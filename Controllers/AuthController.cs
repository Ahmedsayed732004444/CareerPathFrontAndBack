namespace CareerPathFinal.Controllers;

public class AuthController(IAuthService authService, SignInManager<ApplicationUser> signInManager) : Controller
{
    private readonly IAuthService _authService = authService;
    private readonly SignInManager<ApplicationUser> _signInManager = signInManager;

    [HttpGet]
    public IActionResult Login() => View();

    [HttpGet]
    public IActionResult Register() => View();

    [HttpGet]
    public IActionResult ForgotPassword() => View();

    [HttpGet]
    public IActionResult ResetPassword() => View();

    [HttpGet]
    public IActionResult ConfirmEmail() => View();

    [HttpGet]
    public IActionResult ResendConfirmation() => View();

    [HttpGet]
    public async Task<IActionResult> Logout()
    {
        await _signInManager.SignOutAsync();
        return RedirectToAction(nameof(Login));
    }

    [HttpPost]
    [ValidateAntiForgeryToken]
    public async Task<IActionResult> Login(LoginRequest request, CancellationToken cancellationToken)
    {
        if (!ModelState.IsValid) return View(request);

        var result = await _authService.GetTokenAsync(request.Email, request.Password, cancellationToken);

        if (!result.IsSuccess)
        {
            ModelState.AddModelError(string.Empty, result.Error.Description);
            return View(request);
        }

        return RedirectToAction("Index", "Home");
    }

    [HttpPost]
    [ValidateAntiForgeryToken]
    public async Task<IActionResult> Register(RegisterRequest request, CancellationToken cancellationToken)
    {
        if (!ModelState.IsValid) return View(request);

        var result = await _authService.RegisterAsync(request, cancellationToken);

        if (!result.IsSuccess)
        {
            ModelState.AddModelError(string.Empty, result.Error.Description);
            return View(request);
        }

        TempData["Success"] = "Account created! Please check your email to confirm your account.";
        return RedirectToAction(nameof(Login));
    }

    [HttpPost]
    [ValidateAntiForgeryToken]
    public async Task<IActionResult> ConfirmEmail(ConfirmEmailRequest request)
    {
        var result = await _authService.ConfirmEmailAsync(request);
        if (result.IsSuccess)
        {
            TempData["Success"] = "Email confirmed! You can now login.";
            return RedirectToAction(nameof(Login));
        }
        ModelState.AddModelError(string.Empty, result.Error.Description);
        return View(request);
    }

    [HttpPost]
    [ValidateAntiForgeryToken]
    public async Task<IActionResult> ResendConfirmation(ResendConfirmationEmailRequest request)
    {
        await _authService.ResendConfirmationEmailAsync(request);
        TempData["Success"] = "If this email exists, a confirmation link has been sent.";
        return RedirectToAction(nameof(Login));
    }

    [HttpPost]
    [ValidateAntiForgeryToken]
    public async Task<IActionResult> ForgotPassword(ForgetPasswordRequest request)
    {
        await _authService.SendResetPasswordCodeAsync(request.Email);
        TempData["Success"] = "If this email exists, a password reset link has been sent.";
        return RedirectToAction(nameof(Login));
    }

    [HttpPost]
    [ValidateAntiForgeryToken]
    public async Task<IActionResult> ResetPassword(ResetPasswordRequest request)
    {
        var result = await _authService.ResetPasswordAsync(request);
        if (result.IsSuccess)
        {
            TempData["Success"] = "Password reset successfully!";
            return RedirectToAction(nameof(Login));
        }
        ModelState.AddModelError(string.Empty, result.Error.Description);
        return View(request);
    }

    [HttpPost]
    public async Task<IActionResult> Refresh([FromBody] RefreshTokenRequest request, CancellationToken cancellationToken)
    {
        var result = await _authService.GetRefreshTokenAsync(request.Token, request.RefreshToken, cancellationToken);
        return result is null ? BadRequest("Invalid token") : Json(result);
    }
}