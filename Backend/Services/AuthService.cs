using BookStore.DTOs;
using BookStore.Entities;
using Microsoft.AspNetCore.Identity;

namespace BookStore.Services
{
    public class AuthService : IAuthService
    {
        private UserManager<User> _userManager;
        private RoleManager<Role> _roleManager;
        private IJwtTokenService _jwtTokenService;

        public AuthService(UserManager<User> userManager, RoleManager<Role> roleManager, IJwtTokenService jwtTokenService)
        {
            _userManager = userManager;
            _roleManager = roleManager;
            _jwtTokenService = jwtTokenService;
        }

        public async Task<bool> RegisterUser(UserRegisterDTO userRegisterDTO)
        {
            if (userRegisterDTO.Password != userRegisterDTO.ConfirmPassword) throw new Exception("Password do not match.");

            //Check for existing users
            var userExistsByEmail = await CheckUserExistsByEmail(userRegisterDTO.Email);
            if (userExistsByEmail)
            {
                throw new Exception("User with this email already exists");
            }
            var userExistsByUserName = await CheckUserExistsByUserName(userRegisterDTO.UserName);
            if (userExistsByUserName)
            {
                throw new Exception("User with this username already exists");
            }

            //Creating the user object 
            var user = new User
            {
                UserName = userRegisterDTO.UserName,
                Email = userRegisterDTO.Email,
            };

            //Saving to DB
            var result = await _userManager.CreateAsync(user, userRegisterDTO.Password);
            if (!result.Succeeded)
            {
                var errors = string.Join("; ", result.Errors.Select(e => e.Description));
                throw new Exception($"User registration failed: {errors}");
            }

            //Add User role
            //Check if role exists
            var roleExists = await _roleManager.RoleExistsAsync("User");
            if (!roleExists)
            {
                throw new Exception("Role doesn't exist.");
            }
            //Adding that role
            var roleResult = await _userManager.AddToRoleAsync(user, "User");
            if (!roleResult.Succeeded)
            {
                throw new Exception("User role assignment failed");
            }

            return true;
        }

        public async Task<LoginResponseDTO> LoginUser(UserLoginDTO userLoginDTO)
        {
            //Verifying that the email exists
            var user = await _userManager.FindByEmailAsync(userLoginDTO.Email);
            if (user == null)
            {
                throw new Exception("User not found");
            }

            //Validating password
            var isAuthenticated = await _userManager.CheckPasswordAsync(user, userLoginDTO.Password);
            if (!isAuthenticated)
            {
                throw new Exception("Invalid password");
            }

            //Generating Jwt token
            var token = await _jwtTokenService.GenerateUserToken(user);
            if(string.IsNullOrEmpty(token))
            {
                throw new Exception("Token generation failed");
            }

            //Building login response
            LoginResponseDTO loginResponse = new LoginResponseDTO
            {
                Token = token,
                UserId = user.Id,
                UserName = user.UserName,
                Roles = await _userManager.GetRolesAsync(user)
            };

            return loginResponse;
        }

        public async Task<bool> RegisterStaff(StaffRegisterDTO staffRegisterDTO)
        {
            if (staffRegisterDTO.Password != staffRegisterDTO.ConfirmPassword) throw new Exception("Password do not match.");

            //Check for existing users
            var userExistsByEmail = await CheckUserExistsByEmail(staffRegisterDTO.Email);
            if (userExistsByEmail)
            {
                throw new Exception("User with this email already exists");
            }
            var userExistsByUserName = await CheckUserExistsByUserName(staffRegisterDTO.UserName);
            if (userExistsByUserName)
            {
                throw new Exception("User with this username already exists");
            }

            //Creating the user object 
            var user = new User
            {
                UserName = staffRegisterDTO.UserName,
                Email = staffRegisterDTO.Email,
            };

            //Saving to DB
            var result = await _userManager.CreateAsync(user, staffRegisterDTO.Password);
            if (!result.Succeeded)
            {
                var errors = string.Join("; ", result.Errors.Select(e => e.Description));
                throw new Exception($"User registration failed: {errors}");
            }

            //Add Staff role
            //Check if role exists
            var roleExists = await _roleManager.RoleExistsAsync(staffRegisterDTO.RoleName);
            if (!roleExists)
            {
                throw new Exception("Role doesn't exist.");
            }
            //Adding that role
            var roleResult = await _userManager.AddToRoleAsync(user, "User");
            if (!roleResult.Succeeded)
            {
                throw new Exception("User role assignment failed");
            }

            return true;
        }

        public IEnumerable<RoleResponseDTO> GetAllRoles()
        {
            var roles = _roleManager.Roles.ToList();
            return roles.Select(role => new RoleResponseDTO
            {
                RoleId = role.Id,
                RoleName = role.NormalizedName is null? role.Name : role.NormalizedName,
            });
        }

        private async Task<bool> CheckUserExistsByEmail(string email)
        {
            var user = await _userManager.FindByEmailAsync(email);
            if (user != null)
            {
                return true;
            }
            return false;
        }

        private async Task<bool> CheckUserExistsByUserName(string userName)
        {
            var user = await _userManager.FindByNameAsync(userName);
            if (user != null)
            {
                return true;
            }
            return false;
        }
    }
}
