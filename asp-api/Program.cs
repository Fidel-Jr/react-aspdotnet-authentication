using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using react_app_api.Data;
using react_app_api.Dto;
using react_app_api.Models;
using react_app_api.Services;
using Scalar.AspNetCore;
using System.Security.Claims;
using System.Text;
using System.Text.RegularExpressions;

var builder = WebApplication.CreateBuilder(args);


// Swagger / OpenAPI
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();
builder.Services.AddScoped<JwtService>();

// Database
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseNpgsql(
        builder.Configuration.GetConnectionString("DefaultConnection")
    ).UseSnakeCaseNamingConvention()
);

// Identity
builder.Services.AddIdentityCore<ApplicationUser>()
    .AddRoles<IdentityRole>()
    .AddEntityFrameworkStores<AppDbContext>()
    .AddDefaultTokenProviders();

// Authentication (JWT)
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer = builder.Configuration["Jwt:Issuer"],
            ValidAudience = builder.Configuration["Jwt:Audience"],
            IssuerSigningKey = new SymmetricSecurityKey(
                Encoding.UTF8.GetBytes(builder.Configuration["Jwt:SecretKey"]!)
            ),
            ClockSkew = TimeSpan.Zero
        };
    });

// Authorization Policies
builder.Services.AddAuthorization(options =>
{
    options.AddPolicy("AdminOnly", policy => policy.RequireRole("Admin"));
    options.AddPolicy("StaffOnly", policy => policy.RequireRole("Staff"));
});

// CORS
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAll", policy =>
        policy.AllowAnyOrigin()
              .AllowAnyMethod()
              .AllowAnyHeader()
    );
});

builder.Services.AddControllers();


var app = builder.Build();


app.MapScalarApiReference();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();
app.UseCors("AllowAll");

app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();


// API ROUTES

var api = app.MapGroup("/api");
var auth = api.MapGroup("/auth");

// -------- AUTH --------

auth.MapPost("/login", async (
    LoginDto dto,
    UserManager<ApplicationUser> userManager,
    JwtService jwtService
) =>
{
    var user = await userManager.FindByNameAsync(dto.Username);

    if (user == null || !await userManager.CheckPasswordAsync(user, dto.Password))
    {
        return Results.Json(
            new { isSuccess = false, message = "Invalid credentials" },
            statusCode: StatusCodes.Status401Unauthorized
        );
    }

    var roles = await userManager.GetRolesAsync(user);
    var token = jwtService.GenerateToken(user, roles);

    return Results.Ok(new { isSuccess = true, token });
});

auth.MapPost("/register", async (
    RegisterDto dto,
    UserManager<ApplicationUser> userManager,
    RoleManager<IdentityRole> roleManager
) =>
{
    var errors = new List<string>();

    if (string.IsNullOrWhiteSpace(dto.Username))
        errors.Add("Username is required.");

    if (string.IsNullOrWhiteSpace(dto.Email))
        errors.Add("Email is required.");

    if (string.IsNullOrWhiteSpace(dto.Password))
        errors.Add("Password is required.");

    if (!string.IsNullOrWhiteSpace(dto.Email))
    {
        var emailPattern = @"^[^@\s]+@[^@\s]+\.[^@\s]+$";
        if (!Regex.IsMatch(dto.Email, emailPattern))
            errors.Add("Email is not valid.");
    }

    if (errors.Any())
        return Results.BadRequest(new { isSuccess = false, errors });

    var existingUser = await userManager.FindByEmailAsync(dto.Email);
    if (existingUser != null)
        return Results.BadRequest(new
        {
            isSuccess = false,
            errors = new[] { "Email already registered." }
        });

    var user = new ApplicationUser
    {
        UserName = dto.Username,
        Email = dto.Email
    };

    var result = await userManager.CreateAsync(user, dto.Password);
    if (!result.Succeeded)
        return Results.BadRequest(new
        {
            isSuccess = false,
            errors = result.Errors.Select(e => e.Description)
        });

    const string defaultRole = "Admin"; // or Staff

    if (!await roleManager.RoleExistsAsync(defaultRole))
        await roleManager.CreateAsync(new IdentityRole(defaultRole));

    await userManager.AddToRoleAsync(user, defaultRole);

    return Results.Ok(new
    {
        isSuccess = true,
        message = "User registered successfully"
    });
});

// -------- PROTECTED ROUTES --------

api.MapGet("/admin", () => "Welcome Admin!")
   .RequireAuthorization("AdminOnly");

api.MapGet("/profile", (ClaimsPrincipal user) =>
{
    return Results.Ok(new
    {
        Username = user.Identity!.Name
    });
})
.RequireAuthorization();

app.Run();
