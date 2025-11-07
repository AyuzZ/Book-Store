using BookStore.DTOs;
using BookStore.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace BookStore.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : Controller
{
    private IAuthService _authService;

    public AuthController(IAuthService authService)
    {
        _authService = authService;
    }

    [HttpPost("register-user")]
    public async Task<IActionResult> RegisterUser([FromBody] UserRegisterDTO userRegisterDTO)
    {
        try
        {
            var result = await _authService.RegisterUser(userRegisterDTO);
            return Created("User Registered", 201);
        }
        catch (Exception ex)
        {
            return BadRequest(ex.Message);
        }
    }

    [HttpPost("login-user")]
    public async Task<IActionResult> LoginUser([FromBody] UserLoginDTO userLoginDTO)
    {
        try
        {
            var loginResponse = await _authService.LoginUser(userLoginDTO);
            return Ok(loginResponse);
        }
        catch (Exception ex)
        {
            return BadRequest(ex.Message);
        }
    }

    [HttpPost("register-staff")]
    [Authorize(Roles = "SuperAdmin")]
    public async Task<IActionResult> RegisterStaff([FromBody] StaffRegisterDTO staffRegisterDTO)
    {
        try
        {
            var result = await _authService.RegisterStaff(staffRegisterDTO);
            return Created("User Registered", 201);
        }
        catch (Exception ex)
        {
            return BadRequest(ex.Message);
        }
    }

    [HttpGet("get-all-roles")]
    [Authorize(Roles = "SuperAdmin")]
    public IActionResult GetAllRoles()
    {
        try
        {
            var result = _authService.GetAllRoles();
            return Ok(result);
        }
        catch (Exception ex)
        {
            return BadRequest(ex.Message);
        }
    }

}
