namespace IHMS_api.Models
{
    public class User
    {
        public string Uid { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Password { get; set; } = string.Empty;
        public string Name { get; set; } = string.Empty;
        public string RoleId { get; set; } = "standard";
        public string Status { get; set; } = "Inactive";
    }

    public class User
    {
        public string email { get; set; } = string.Empty;
        public string password { get; set; } = string.Empty;
        public string name { get; set; } = string.Empty;
    }
}
