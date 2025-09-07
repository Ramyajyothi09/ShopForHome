using Microsoft.AspNetCore.Mvc;
using Microsoft.IdentityModel.Tokens;
using ShopForHome.Api.Data;
using ShopForHome.Api.Models.User;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;

namespace ShopForHome.Api.Controllers.Api
{
    [ApiController]
    [Route("api/auth")]
    public class AuthApiController : ControllerBase
    {
        private readonly ShopForHomeDbContext _context;
        private readonly IConfiguration _config;

        public AuthApiController(ShopForHomeDbContext context, IConfiguration config)
        {
            _context = context;
            _config = config;
        }

        // POST: /api/auth/register
       [HttpPost("register")]
        public IActionResult Register([FromBody] RegisterUserDto dto)
        {
            if (string.IsNullOrWhiteSpace(dto.Name) || string.IsNullOrWhiteSpace(dto.Email) || string.IsNullOrWhiteSpace(dto.Password))
                return BadRequest(new { Message = "Name, email, and password are required." });

            if (_context.Users.Any(u => u.Email == dto.Email))
                return BadRequest(new { Message = "Email already registered" });

            var user = new ShopForHome.Api.Models.User.User
            {
                UserId = Guid.NewGuid().ToString(),
                Name = dto.Name,
                Email = dto.Email,
                PasswordHash = HashPassword(dto.Password),
                Role = "User",
                CreatedAt = DateTime.Now
            };

            _context.Users.Add(user);
            _context.SaveChanges();

            var token = GenerateJwtToken(user);

            return Ok(new { Message = "Registered successfully", UserId = user.UserId, Role = user.Role, Token = token, Name = user.Name });
        }
        // POST: /api/auth/login
        [HttpPost("login")]
        public IActionResult Login([FromBody] LoginDto loginRequest)
        {
            if (string.IsNullOrWhiteSpace(loginRequest.Email) || string.IsNullOrWhiteSpace(loginRequest.Password))
                return BadRequest(new { Message = "Email and password are required." });

            var user = _context.Users.FirstOrDefault(u => u.Email == loginRequest.Email);
            
            if (user == null)
                return Unauthorized(new { Message = "Invalid credentials" });

            var incomingPasswordHash = HashPassword(loginRequest.Password);
            if (user.PasswordHash != incomingPasswordHash)
                return Unauthorized(new { Message = "Invalid credentials" });

            var token = GenerateJwtToken(user);
            return Ok(new { Message = "Login successful", Token = token, UserId = user.UserId, Role = user.Role, Name = user.Name });
        }

        // POST: /api/auth/logout
        [HttpPost("logout")]
        public IActionResult Logout()
        {
            // JWT logout is handled client-side (just delete token)
            return Ok(new { Message = "Logout successful" });
        }

        // --- Helper methods ---
        private string HashPassword(string password)
        {
            if (password == null) return string.Empty;
            var bytes = System.Security.Cryptography.SHA256.HashData(Encoding.UTF8.GetBytes(password));
            return Convert.ToBase64String(bytes);
        }

        private bool VerifyPassword(string password, string storedHash)
        {
            var hash = HashPassword(password);
            return hash == storedHash;
        }

        private string GenerateJwtToken(ShopForHome.Api.Models.User.User user)
        {
            var claims = new[]
            {
                new Claim(ClaimTypes.NameIdentifier, user.UserId),
                new Claim(ClaimTypes.Email, user.Email ?? string.Empty),
                new Claim(ClaimTypes.Role, user.Role ?? "User")
            };

            var jwtKey = _config["Jwt:Key"] ?? throw new InvalidOperationException("JWT Key is not configured.");
            var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey));
            var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

            var token = new JwtSecurityToken(
                issuer: _config["Jwt:Issuer"],
                audience: _config["Jwt:Audience"],
                claims: claims,
                expires: DateTime.Now.AddHours(1),
                signingCredentials: creds);

            return new JwtSecurityTokenHandler().WriteToken(token);
        }
    }
}
