using EquityCrowdfunding.API.DTOs;
using EquityCrowdfunding.API.Models;

namespace EquityCrowdfunding.API.Interfaces
{
    public interface IUserRepository
    {
        Task<IEnumerable<User>> GetAllUsersAsync();//get all users
        Task<User?> GetUserByEmailAsync(string email);//used for login and duplicate email check
        Task<int> RegisterUserAsync(RegisterUserDto registerUserDto);//used to create a user
    }
}