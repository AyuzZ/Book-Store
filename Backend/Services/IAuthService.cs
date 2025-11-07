using BookStore.DTOs;

namespace BookStore.Services
{
    public interface IAuthService
    {
        Task<bool> RegisterUser(UserRegisterDTO userRegisterDTO);
        Task<LoginResponseDTO> LoginUser(UserLoginDTO userLoginDTO);
        Task<bool> RegisterStaff(StaffRegisterDTO staffRegisterDTO);
        IEnumerable<RoleResponseDTO> GetAllRoles();
    }
}
