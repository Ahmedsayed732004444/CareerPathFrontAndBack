using CareerPathFinal.Authentication.Filters;
using CareerPathFinal.Contracts.Roles;

namespace CareerPathFinal.Controllers;

[Authorize]
public class RoleController(IRoleService roleService) : Controller
{
    private readonly IRoleService _roleService = roleService;

    [HttpGet]
    [HasPermission(Permissions.GetRoles)]
    public async Task<IActionResult> Index(CancellationToken cancellationToken)
    {
        var roles = await _roleService.GetAllAsync(includeDisabled: true, cancellationToken: cancellationToken);
        return View(roles);
    }

    [HttpGet]
    [HasPermission(Permissions.GetRoles)]
    public async Task<IActionResult> Details(string id)
    {
        var result = await _roleService.GetAsync(id);
        if (!result.IsSuccess)
            return NotFound();
        return View(result.Value);
    }

    [HttpGet]
    [HasPermission(Permissions.AddRoles)]
    public IActionResult Create()
    {
        ViewBag.AllPermissions = Permissions.GetAllPermissions();
        return View();
    }

    [HttpPost]
    [ValidateAntiForgeryToken]
    [HasPermission(Permissions.AddRoles)]
    public async Task<IActionResult> Create(RoleRequest request)
    {
        if (!ModelState.IsValid)
        {
            ViewBag.AllPermissions = Permissions.GetAllPermissions();
            return View(request);
        }

        var result = await _roleService.AddAsync(request);
        if (!result.IsSuccess)
        {
            ModelState.AddModelError(string.Empty, result.Error.Description);
            ViewBag.AllPermissions = Permissions.GetAllPermissions();
            return View(request);
        }

        TempData["Success"] = "Role created successfully!";
        return RedirectToAction(nameof(Index));
    }

    [HttpGet]
    [HasPermission(Permissions.UpdateRoles)]
    public async Task<IActionResult> Edit(string id)
    {
        var result = await _roleService.GetAsync(id);
        if (!result.IsSuccess)
            return NotFound();

        ViewBag.AllPermissions = Permissions.GetAllPermissions();
        var request = new RoleRequest(result.Value.Name, result.Value.Permissions.ToList());
        ViewBag.RoleId = id;
        return View(request);
    }

    [HttpPost]
    [ValidateAntiForgeryToken]
    [HasPermission(Permissions.UpdateRoles)]
    public async Task<IActionResult> Edit(string id, RoleRequest request)
    {
        if (!ModelState.IsValid)
        {
            ViewBag.AllPermissions = Permissions.GetAllPermissions();
            ViewBag.RoleId = id;
            return View(request);
        }

        var result = await _roleService.UpdateAsync(id, request);
        if (!result.IsSuccess)
        {
            ModelState.AddModelError(string.Empty, result.Error.Description);
            ViewBag.AllPermissions = Permissions.GetAllPermissions();
            ViewBag.RoleId = id;
            return View(request);
        }

        TempData["Success"] = "Role updated successfully!";
        return RedirectToAction(nameof(Index));
    }

    [HttpPost]
    [ValidateAntiForgeryToken]
    [HasPermission(Permissions.UpdateRoles)]
    public async Task<IActionResult> ToggleStatus(string id)
    {
        await _roleService.ToggleStatusAsync(id);
        TempData["Success"] = "Role status toggled.";
        return RedirectToAction(nameof(Index));
    }
}
