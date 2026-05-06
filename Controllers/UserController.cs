using CareerPathFinal.Authentication.Filters;
using CareerPathFinal.Contracts.Users;

namespace CareerPathFinal.Controllers;

[Authorize]
public class UserController(IUserService userService, IRoleService roleService, IUserProfileService userProfileService) : Controller
{
    private readonly IUserService _userService = userService;
    private readonly IRoleService _roleService = roleService;
    private readonly IUserProfileService _userProfileService = userProfileService;

    [HttpGet]
    [HasPermission(Permissions.GetUsers)]
    public async Task<IActionResult> Index(CancellationToken cancellationToken)
    {
        var users = await _userService.GetAllAsync(cancellationToken);
        return View(users);
    }

    [HttpGet]
    [HasPermission(Permissions.GetUsers)]
    public async Task<IActionResult> Details(string id)
    {
        var userResult = await _userService.GetAsync(id);
        if (!userResult.IsSuccess)
            return NotFound();

        var profile = await _userProfileService.GetAsync(id);

        ViewBag.User = userResult.Value;
        return View(profile);
    }

    [HttpGet]
    [HasPermission(Permissions.AddUsers)]
    public async Task<IActionResult> Create(CancellationToken cancellationToken)
    {
        ViewBag.AllRoles = await _roleService.GetAllAsync(cancellationToken: cancellationToken);
        return View();
    }

    [HttpPost]
    [ValidateAntiForgeryToken]
    [HasPermission(Permissions.AddUsers)]
    public async Task<IActionResult> Create(CreateUserRequest request, CancellationToken cancellationToken)
    {
        if (!ModelState.IsValid)
        {
            ViewBag.AllRoles = await _roleService.GetAllAsync(cancellationToken: cancellationToken);
            return View(request);
        }

        var result = await _userService.AddAsync(request, cancellationToken);
        if (!result.IsSuccess)
        {
            ModelState.AddModelError(string.Empty, result.Error.Description);
            ViewBag.AllRoles = await _roleService.GetAllAsync(cancellationToken: cancellationToken);
            return View(request);
        }

        TempData["Success"] = "User created successfully!";
        return RedirectToAction(nameof(Index));
    }

    [HttpGet]
    [HasPermission(Permissions.UpdateUsers)]
    public async Task<IActionResult> Edit(string id, CancellationToken cancellationToken)
    {
        var result = await _userService.GetAsync(id);
        if (!result.IsSuccess)
            return NotFound();

        ViewBag.AllRoles = await _roleService.GetAllAsync(cancellationToken: cancellationToken);
        ViewBag.UserId = id;
        var request = new UpdateUserRequest(result.Value.FirstName, result.Value.LastName, result.Value.Email!, result.Value.Roles.ToList());
        return View(request);
    }

    [HttpPost]
    [ValidateAntiForgeryToken]
    [HasPermission(Permissions.UpdateUsers)]
    public async Task<IActionResult> Edit(string id, UpdateUserRequest request, CancellationToken cancellationToken)
    {
        if (!ModelState.IsValid)
        {
            ViewBag.AllRoles = await _roleService.GetAllAsync(cancellationToken: cancellationToken);
            ViewBag.UserId = id;
            return View(request);
        }

        var result = await _userService.UpdateAsync(id, request, cancellationToken);
        if (!result.IsSuccess)
        {
            ModelState.AddModelError(string.Empty, result.Error.Description);
            ViewBag.AllRoles = await _roleService.GetAllAsync(cancellationToken: cancellationToken);
            ViewBag.UserId = id;
            return View(request);
        }

        TempData["Success"] = "User updated successfully!";
        return RedirectToAction(nameof(Index));
    }

    [HttpPost]
    [ValidateAntiForgeryToken]
    [HasPermission(Permissions.UpdateUsers)]
    public async Task<IActionResult> ToggleStatus(string id)
    {
        await _userService.ToggleStatus(id);
        TempData["Success"] = "User status toggled.";
        return RedirectToAction(nameof(Index));
    }

    [HttpPost]
    [ValidateAntiForgeryToken]
    [HasPermission(Permissions.UpdateUsers)]
    public async Task<IActionResult> Unlock(string id)
    {
        await _userService.Unlock(id);
        TempData["Success"] = "User unlocked.";
        return RedirectToAction(nameof(Index));
    }
}
