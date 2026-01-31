using Microsoft.AspNetCore.Identity;

namespace react_app_api.Models
{
    public class ApplicationUser : IdentityUser
    {
        public string FullName { get; set; } = string.Empty;
        public string ImagePath { get; set; } = "default.png";
    }
}
