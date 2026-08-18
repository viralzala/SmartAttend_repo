using Microsoft.AspNetCore.Mvc;
using Services;

namespace SmartAttend.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly IAuthService _auth;
    public AuthController(IAuthService auth) => _auth = auth;

    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] LoginRequest req)
    {
        var (token, user) = await _auth.LoginAsync(req.Username, req.Password);
        return Ok(new { token, user });
    }

    public record LoginRequest(string Username, string Password);
}
