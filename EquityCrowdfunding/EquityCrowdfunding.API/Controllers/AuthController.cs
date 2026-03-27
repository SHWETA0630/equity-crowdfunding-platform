using EquityCrowdfunding.API.DTOs;
using EquityCrowdfunding.API.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace EquityCrowdfunding.API.Controllers
{
    // Marks this class as an API controller
    // This enables automatic model validation and API-specific behavior
    [ApiController]

    // Sets the route pattern for this controller
    // [controller] becomes "Auth"
    // So the base route becomes: api/Auth
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        // Private readonly field to use the authentication service
        private readonly IAuthService _authService;

        // Constructor injection
        // ASP.NET Core will automatically provide AuthService here
        public AuthController(IAuthService authService)
        {
            _authService = authService;
        }

        // Handles POST requests to: api/Auth/register
        [HttpPost("register")]
        public async Task<IActionResult> Register([FromBody] RegisterUserDto dto)
        {
            // Call the service method
            var result = await _authService.RegisterAsync(dto);

            // If email already exists, return 400 BadRequest
            if (result == "Email already exists")
            {
                return BadRequest(new { message = result });
            }

            // Otherwise return 200 OK with success message
            return Ok(new { message = result });
        }

        // Handles POST requests to: api/Auth/login
        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoginUserDto dto)
        {
            // Call the service method
            var result = await _authService.LoginAsync(dto);

            // If login fails, return 401 Unauthorized
            if (result == null)
            {
                return Unauthorized(new { message = "Invalid email or password." });
            }

            // Otherwise return 200 OK with user data
            return Ok(result);
        }
    }
}