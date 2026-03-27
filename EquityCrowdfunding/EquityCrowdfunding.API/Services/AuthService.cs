using EquityCrowdfunding.API.DTOs; // Import DTOs (used for receiving data from frontend)
using EquityCrowdfunding.API.Models;// Import Models (User model is used here for password hashing)
using EquityCrowdfunding.API.Interfaces; // Import Interfaces (for dependency injection)
using Microsoft.AspNetCore.Identity; // Used for hashing and verifying passwords securely
using Microsoft.IdentityModel.Tokens; // Used for JWT token creation
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims; // Used to add user information inside token

// Used to convert string to byte (for JWT key)
using System.Text;

namespace EquityCrowdfunding.API.Services
{
    // AuthService handles authentication logic like Register and Login
    public class AuthService : IAuthService
    {
        // Repository to interact with database
        private readonly IUserRepository _userRepository;

        // Used to access appsettings.json (JWT key, issuer, etc.)
        private readonly IConfiguration _configuration;

        // Constructor (Dependency Injection)
        public AuthService(IUserRepository userRepository, IConfiguration configuration)
        {
            _userRepository = userRepository;
            _configuration = configuration;
        }

        // ---------------------------
        // REGISTER FUNCTION
        // ---------------------------
        public async Task<string> RegisterAsync(RegisterUserDto dto)
        {
            // Check if user already exists in database
            var existingUser = await _userRepository.GetUserByEmailAsync(dto.Email);

            if (existingUser != null)
            {
                // If email already exists, return message
                return "Email already exists";
            }

            // Convert role to uppercase (for consistency: INVESTOR / ADMIN etc.)
            dto.Role = dto.Role.ToUpper();

            // Save user to database
            await _userRepository.RegisterUserAsync(dto);

            // Return success message
            return "User registered successfully.";
        }

        // ---------------------------
        // LOGIN FUNCTION
        // ---------------------------
        public async Task<object?> LoginAsync(LoginUserDto dto)
        {
            // Get user from database using email
            var user = await _userRepository.GetUserByEmailAsync(dto.Email);

            if (user == null)
            {
                // If user not found, return null
                return null;
            }

            // Create password hasher (used to verify password)
            var passwordHasher = new PasswordHasher<User>();

            // Compare entered password with stored hashed password
            var result = passwordHasher.VerifyHashedPassword(
                user,
                user.PasswordHash,
                dto.Password
            );

            // If password is incorrect
            if (result == PasswordVerificationResult.Failed)
            {
                return null;
            }

            // ---------------------------
            // CREATE JWT TOKEN
            // ---------------------------

            // Claims = user information stored inside token
            var claims = new[]
            {
                new Claim(ClaimTypes.NameIdentifier, user.UserId.ToString()), // User ID
                new Claim(ClaimTypes.Name, user.FullName),                   // Name
                new Claim(ClaimTypes.Email, user.Email),                     // Email
                new Claim(ClaimTypes.Role, user.Role)                        // Role (IMPORTANT for authorization)
            };

            // Secret key from appsettings.json
            var key = new SymmetricSecurityKey(
                Encoding.UTF8.GetBytes(_configuration["Jwt:Key"]!)
            );

            // Signing credentials (security algorithm)
            var creds = new SigningCredentials(
                key,
                SecurityAlgorithms.HmacSha256
            );

            // Create JWT token
            var token = new JwtSecurityToken(
                issuer: _configuration["Jwt:Issuer"],      // Who created the token
                audience: _configuration["Jwt:Audience"],  // Who can use the token
                claims: claims,                            // User data inside token
                expires: DateTime.UtcNow.AddMinutes(
                    Convert.ToDouble(_configuration["Jwt:ExpiryInMinutes"])
                ),                                         // Token expiry time
                signingCredentials: creds                  // Security signing
            );

            // Convert token object to string
            var jwtToken = new JwtSecurityTokenHandler().WriteToken(token);

            // ---------------------------
            // RETURN RESPONSE
            // ---------------------------

            return new
            {
                message = "Login successful.",

                // JWT token sent to frontend
                token = jwtToken,

                // User details sent to frontend
                user = new
                {
                    user.UserId,
                    user.FullName,
                    user.Email,
                    user.Phone,
                    user.Role,
                    user.IsActive,
                    user.CreatedAt
                }
            };
        }
    }
}