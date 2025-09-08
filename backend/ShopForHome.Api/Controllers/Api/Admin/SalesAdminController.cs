using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ShopForHome.Api.Data;
using System.Security.Claims;

namespace ShopForHome.Api.Controllers.Api.Admin
{
    [ApiController]
    [Route("api/admin/sales")]
    [Authorize]
    public class SalesAdminController : ControllerBase
    {
        private readonly ShopForHomeDbContext _context;

        public SalesAdminController(ShopForHomeDbContext context)
        {
            _context = context;
        }

        private string GetUserRole()
        {
            return User.FindFirst(ClaimTypes.Role)?.Value ?? "User";
        }

        // GET: api/admin/sales/report?startDate=2023-01-01&endDate=2023-12-31
        [HttpGet("report")]
        public IActionResult GetSalesReport([FromQuery] DateTime? startDate, [FromQuery] DateTime? endDate)
        {
            var currentUserRole = GetUserRole();
            if (currentUserRole != "Admin" && currentUserRole != "SuperAdmin")
                return Forbid();

            var query = _context.Orders
                .Include(o => o.OrderItems)
                .ThenInclude(oi => oi.Product)
                .AsQueryable();

            if (startDate.HasValue)
                query = query.Where(o => o.OrderDate >= startDate.Value);

            if (endDate.HasValue)
                query = query.Where(o => o.OrderDate <= endDate.Value);

            var orders = query.ToList();

            var totalSales = orders.Sum(o => o.TotalAmount);
            var totalOrders = orders.Count;
            var averageOrderValue = totalOrders > 0 ? totalSales / totalOrders : 0;

            var salesByProduct = orders
                .SelectMany(o => o.OrderItems)
                .GroupBy(oi => oi.Product.Name)
                .Select(g => new
                {
                    productName = g.Key,
                    totalQuantity = g.Sum(oi => oi.Quantity),
                    totalRevenue = g.Sum(oi => oi.Quantity * oi.Price)
                })
                .OrderByDescending(p => p.totalRevenue)
                .ToList();

            return Ok(new
            {
                period = new { startDate, endDate },
                summary = new
                {
                    totalSales,
                    totalOrders,
                    averageOrderValue
                },
                salesByProduct
            });
        }

        // GET: api/admin/sales/total
        [HttpGet("total")]
        public IActionResult GetTotalSales()
        {
            var currentUserRole = GetUserRole();
            if (currentUserRole != "Admin" && currentUserRole != "SuperAdmin")
                return Forbid();

            var totalSales = _context.Orders.Sum(o => o.TotalAmount);
            var totalOrders = _context.Orders.Count();
            var totalProductsSold = _context.OrderItems.Sum(oi => oi.Quantity);

            return Ok(new
            {
                totalSales,
                totalOrders,
                totalProductsSold
            });
        }

        // GET: api/admin/sales/recent
        [HttpGet("recent")]
        public IActionResult GetRecentSales([FromQuery] int count = 10)
        {
            var currentUserRole = GetUserRole();
            if (currentUserRole != "Admin" && currentUserRole != "SuperAdmin")
                return Forbid();

            var recentOrders = _context.Orders
                .Include(o => o.User)
                .Include(o => o.OrderItems)
                .ThenInclude(oi => oi.Product)
                .OrderByDescending(o => o.OrderDate)
                .Take(count)
                .Select(o => new
                {
                    o.OrderId,
                    o.OrderDate,
                    o.TotalAmount,
                    o.Status,
                    user = new
                    {
                        o.User.Name,
                        o.User.Email
                    },
                    items = o.OrderItems.Select(oi => new
                    {
                        oi.Product.Name,
                        oi.Quantity,
                        oi.Price
                    }).ToList()
                })
                .ToList();

            return Ok(recentOrders);
        }

        // GET: api/admin/sales/daily?days=30
        [HttpGet("daily")]
        public IActionResult GetDailySales([FromQuery] int days = 30)
        {
            var currentUserRole = GetUserRole();
            if (currentUserRole != "Admin" && currentUserRole != "SuperAdmin")
                return Forbid();

            var startDate = DateTime.Now.AddDays(-days);

            var dailySales = _context.Orders
                .Where(o => o.OrderDate >= startDate)
                .GroupBy(o => o.OrderDate.Date)
                .Select(g => new
                {
                    date = g.Key,
                    totalSales = g.Sum(o => o.TotalAmount),
                    orderCount = g.Count()
                })
                .OrderBy(d => d.date)
                .ToList();

            return Ok(dailySales);
        }
    }
}
