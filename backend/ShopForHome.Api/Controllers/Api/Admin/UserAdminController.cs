using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ShopForHome.Api.Data;
using ShopForHome.Api.Models.User;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;

namespace ShopForHome.Api.Controllers.Api.Admin
{
    [ApiController]
    [Route("api/admin/users")]
    [Authorize]
    public class UserAdminController : ControllerBase
    {
        private readonly ShopForHomeDbContext _context;

        public UserAdminController(ShopForHomeDbContext context)
        {
            _context = context;
        }

        private string GetUserId()
        {
            return User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? throw new UnauthorizedAccessException("User not found");
        }

        private string GetUserRole()
        {
            return User.FindFirst(ClaimTypes.Role)?.Value ?? "User";
        }

        // GET: api/admin/users
        [HttpGet]
        public IActionResult GetAllUsers()
        {
            var currentUserRole = GetUserRole();
            if (currentUserRole != "Admin" && currentUserRole != "SuperAdmin")
                return Forbid();

            var users = _context.Users
                .Select(u => new
                {
                    u.UserId,
                    u.Name,
                    u.Email,
                    u.Role,
                    u.CreatedAt
                })
                .ToList();

            return Ok(users);
        }

        // GET: api/admin/users/{userId}
        [HttpGet("{userId}")]
        public IActionResult GetUser(string userId)
        {
            var currentUserRole = GetUserRole();
            if (currentUserRole != "Admin" && currentUserRole != "SuperAdmin")
                return Forbid();

            var user = _context.Users.Find(userId);
            if (user == null) return NotFound();

            return Ok(new
            {
                user.UserId,
                user.Name,
                user.Email,
                user.Role,
                user.CreatedAt
            });
        }

        // PUT: api/admin/users/{userId}/role
        [HttpPut("{userId}/role")]
        public IActionResult UpdateUserRole(string userId, [FromBody] UpdateRoleDto dto)
        {
            var currentUserRole = GetUserRole();
            if (currentUserRole != "SuperAdmin")
                return Forbid("Only SuperAdmin can update user roles");

            var user = _context.Users.Find(userId);
            if (user == null) return NotFound();

            if (dto.Role != "User" && dto.Role != "Admin" && dto.Role != "SuperAdmin")
                return BadRequest("Invalid role");

            user.Role = dto.Role;
            _context.SaveChanges();

            return Ok(new { message = "User role updated successfully" });
        }

        // DELETE: api/admin/users/{userId}
        [HttpDelete("{userId}")]
        public IActionResult DeleteUser(string userId)
        {
            var currentUserRole = GetUserRole();
            if (currentUserRole != "SuperAdmin")
                return Forbid("Only SuperAdmin can delete users");

            var user = _context.Users.Find(userId);
            if (user == null) return NotFound();

            _context.Users.Remove(user);
            _context.SaveChanges();

            return Ok(new { message = "User deleted successfully" });
        }

        // POST: api/admin/users
        [HttpPost]
        public IActionResult CreateUser([FromBody] CreateUserDto dto)
        {
            var currentUserRole = GetUserRole();
            if (currentUserRole != "Admin" && currentUserRole != "SuperAdmin")
                return Forbid();

            if (string.IsNullOrWhiteSpace(dto.Name) || string.IsNullOrWhiteSpace(dto.Email) || string.IsNullOrWhiteSpace(dto.Password))
                return BadRequest(new { Message = "Name, email, and password are required." });

            if (_context.Users.Any(u => u.Email == dto.Email))
                return BadRequest(new { Message = "Email already registered" });

            var user = new User
            {
                UserId = Guid.NewGuid().ToString(),
                Name = dto.Name,
                Email = dto.Email,
                PasswordHash = HashPassword(dto.Password),
                Role = dto.Role ?? "User",
                CreatedAt = DateTime.Now
            };

            _context.Users.Add(user);
            _context.SaveChanges();

            return Ok(new { Message = "User created successfully", UserId = user.UserId });
        }

        private string HashPassword(string password)
        {
            if (password == null) return string.Empty;
            var bytes = System.Security.Cryptography.SHA256.HashData(Encoding.UTF8.GetBytes(password));
            return Convert.ToBase64String(bytes);
        }
    }

    public class UpdateRoleDto
    {
        public string Role { get; set; }
    }

    public class CreateUserDto
    {
        public string Name { get; set; }
        public string Email { get; set; }
        public string Password { get; set; }
        public string Role { get; set; } = "User";
    }
}
