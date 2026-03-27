using EquityCrowdfunding.API.DTOs;

namespace EquityCrowdfunding.API.Interfaces
{
    public interface IAuthService
    {
        Task<string> RegisterAsync(RegisterUserDto dto);
        Task<object?> LoginAsync(LoginUserDto dto);
    }
}