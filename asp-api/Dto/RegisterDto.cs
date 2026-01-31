using System.ComponentModel.DataAnnotations;

namespace react_app_api.Dto
{
    public class RegisterDto
    {
        [Required]
        public string Username { get; set; } = string.Empty;
        [Required]
        public required string Email { get; set; }
        public required string Password { get; set; }
    }
}
