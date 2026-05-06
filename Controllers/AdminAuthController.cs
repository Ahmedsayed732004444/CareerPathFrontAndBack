namespace CareerPathFinal.Controllers;

/// <summary>
/// Handles Admin-only authentication, completely separate from the regular user login flow.
/// </summary>
public class AdminAuthController(
    IAuthService authService,
    SignInManager<ApplicationUser> signInManager) : Controller
{
    private readonly IAuthService _authService = authService;
    private readonly SignInManager<ApplicationUser> _signInManager = signInManager;

    // GET: /AdminAuth/Login
    [HttpGet]
    public IActionResult Login()
    {
        // If already logged in as Admin, redirect straight to the dashboard
        if (User.Identity?.IsAuthenticated == true && User.IsInRole("Admin"))
            return RedirectToAction("Index", "Admin");

        return View();
    }

    // POST: /AdminAuth/Login
    [HttpPost]
    [ValidateAntiForgeryToken]
    public async Task<IActionResult> Login(LoginRequest request, CancellationToken cancellationToken)
    {
        if (!ModelState.IsValid)
            return View(request);

        // Authenticate via shared AuthService
        var result = await _authService.GetTokenAsync(request.Email, request.Password, cancellationToken);

        if (!result.IsSuccess)
        {
            ModelState.AddModelError(string.Empty, result.Error.Description);
            return View(request);
        }

        // Extra guard: make sure this user really is an Admin
        var user = await signInManager.UserManager.FindByEmailAsync(request.Email);
        if (user is null || !await signInManager.UserManager.IsInRoleAsync(user, "Admin"))
        {
            // Sign out the cookie that was set by GetTokenAsync, then reject
            await _signInManager.SignOutAsync();
            ModelState.AddModelError(string.Empty, "Access denied. This portal is for administrators only.");
            return View(request);
        }

        return RedirectToAction("Index", "Admin");
    }

    // GET: /AdminAuth/Logout
    [HttpGet]
    public async Task<IActionResult> Logout()
    {
        await _signInManager.SignOutAsync();
        return RedirectToAction(nameof(Login));
    }
}
