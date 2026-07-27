using IHMS_api.Models;
using Microsoft.EntityFrameworkCore;

namespace IHMS_api.Data
{
    public class IhmsDbContext : DbContext
    {
        public IhmsDbContext(DbContextOptions<IhmsDbContext> options)
            : base(options)
        {
        }

        public DbSet<User> Users => Set<User>();
        public DbSet<Manufacturer> Manufacturers => Set<Manufacturer>();
        public DbSet<Supplier> Suppliers => Set<Supplier>();
        public DbSet<Product> Products => Set<Product>();
        public DbSet<ProductBatch> ProductBatches => Set<ProductBatch>();
        public DbSet<InventoryLocation> InventoryLocations => Set<InventoryLocation>();
        public DbSet<Inventory> Inventory => Set<Inventory>();
        public DbSet<Hospital> Hospitals => Set<Hospital>();
        public DbSet<Quote> Quotes => Set<Quote>();
        public DbSet<QuoteItem> QuoteItems => Set<QuoteItem>();
        public DbSet<Order> Orders => Set<Order>();
        public DbSet<OrderItem> OrderItems => Set<OrderItem>();
        public DbSet<ExchangeRate> ExchangeRates => Set<ExchangeRate>();
        public DbSet<StockMovement> StockMovements => Set<StockMovement>();
        public DbSet<AuditLog> AuditLogs => Set<AuditLog>();

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            modelBuilder.Entity<Inventory>()
                .HasKey(i => new { i.BatchId, i.LocationId });

            modelBuilder.Entity<OrderItem>()
                .HasKey(i => new { i.OrderId, i.BatchId });

            modelBuilder.Entity<QuoteItem>()
                .HasKey(i => new { i.QuoteId, i.ProductId });

            modelBuilder.Entity<Product>()
                .HasIndex(p => p.SKU)
                .IsUnique();

            modelBuilder.Entity<Hospital>()
                .HasIndex(h => h.CustomerCode)
                .IsUnique();

            modelBuilder.Entity<User>()
                .HasIndex(u => u.Email)
                .IsUnique();

            modelBuilder.Entity<ExchangeRate>()
                .HasIndex(e => new { e.Currency, e.EffectiveDate });
        }
    }
}