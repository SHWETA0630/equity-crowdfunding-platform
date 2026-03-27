using Dapper;
using EquityCrowdfunding.API.Data;
using EquityCrowdfunding.API.DTOs;
using EquityCrowdfunding.API.Models;
using EquityCrowdfunding.API.Interfaces;
using Microsoft.AspNetCore.Identity;

namespace EquityCrowdfunding.API.Repositories
{
    public class UserRepository : IUserRepository
    {
        private readonly DapperContext _context;

        public UserRepository(DapperContext context)
        {
            _context = context;
        }

        public async Task<IEnumerable<User>> GetAllUsersAsync()
        {
            var query = "SELECT * FROM Users";

            using var connection = _context.CreateConnection();
            var users = await connection.QueryAsync<User>(query);
            return users;
        }

        public async Task<User?> GetUserByEmailAsync(string email)
        {
            var query = "SELECT * FROM Users WHERE Email = @Email";

            using var connection = _context.CreateConnection();
            return await connection.QueryFirstOrDefaultAsync<User>(query, new { Email = email });
        }

        public async Task<int> RegisterUserAsync(RegisterUserDto registerUserDto)
        {
            var user = new User
            {
                FullName = registerUserDto.FullName,
                Email = registerUserDto.Email,
                Phone = registerUserDto.Phone,
                Role = registerUserDto.Role,
                IsActive = true,
                CreatedAt = DateTime.UtcNow
            };

            var passwordHasher = new PasswordHasher<User>();
            user.PasswordHash = passwordHasher.HashPassword(user, registerUserDto.Password);

            var query = @"
                INSERT INTO Users (FullName, Email, PasswordHash, Phone, Role, IsActive, CreatedAt)
                VALUES (@FullName, @Email, @PasswordHash, @Phone, @Role, @IsActive, @CreatedAt);
                SELECT CAST(SCOPE_IDENTITY() as int);";

            using var connection = _context.CreateConnection();
            return await connection.ExecuteScalarAsync<int>(query, user);
        }
    }
}