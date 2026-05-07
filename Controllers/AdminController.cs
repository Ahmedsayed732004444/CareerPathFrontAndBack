using CareerPathFinal.Contracts.Common;
using CareerPathFinal.Contracts.Users;

namespace CareerPathFinal.Controllers;

[Authorize(Roles = "Admin")]
public class AdminController(
    IUserService userService,
    IRoleService roleService,
    IMembershipUpgradeService membershipUpgradeService) : Controller
{
    private readonly IUserService _userService = userService;
    private readonly IRoleService _roleService = roleService;
    private readonly IMembershipUpgradeService _membershipUpgradeService = membershipUpgradeService;

    public async Task<IActionResult> Index(CancellationToken cancellationToken)
    {
        ViewBag.TotalUsers = await _userService.GetCountAsync(cancellationToken);
        ViewBag.TotalRoles = await _roleService.GetCountAsync(cancellationToken);

        var upgrades = await _membershipUpgradeService.GetMembershipUpgradeStatusAsync(
            new RequestFilters { PageSize = 1 }, cancellationToken);
        ViewBag.PendingUpgrades = upgrades.IsSuccess ? upgrades.Value.TotalCount : 0;

        return View();
    }

    [HttpGet]
    public async Task<IActionResult> UsersSection(CancellationToken cancellationToken)
    {
        var users = await _userService.GetAllAsync(cancellationToken);
        return PartialView("_UsersPartial", users);
    }

    [HttpGet]
    public async Task<IActionResult> RolesSection(CancellationToken cancellationToken)
    {
        var roles = await _roleService.GetAllAsync(includeDisabled: true, cancellationToken: cancellationToken);
        return PartialView("_RolesPartial", roles);
    }

    [HttpGet]
    public async Task<IActionResult> UpgradesSection(RequestFilters filters, CancellationToken cancellationToken)
    {
        filters = filters with { PageSize = 10 };
        var upgrades = await _membershipUpgradeService.GetMembershipUpgradeStatusAsync(filters, cancellationToken);
        return PartialView("_UpgradesPartial", upgrades.IsSuccess ? upgrades.Value.Items : new List<MembershipUpgradeResponse>());
    }

    [HttpPost]
    [ValidateAntiForgeryToken]
    public async Task<IActionResult> ApproveUpgrade(string id, CancellationToken cancellationToken)
    {
        var result = await _membershipUpgradeService.ApprovedRequestAsync(id, cancellationToken);
        TempData["Success"] = result.IsSuccess ? "Request approved successfully." : result.Error.Description;
        return RedirectToAction(nameof(Index), new { section = "upgrades" });
    }

    [HttpPost]
    [ValidateAntiForgeryToken]
    public async Task<IActionResult> RejectUpgrade(string id, CancellationToken cancellationToken)
    {
        var result = await _membershipUpgradeService.RejectedRequestAsync(id, cancellationToken);
        TempData["Success"] = result.IsSuccess ? "Request rejected." : result.Error.Description;
        return RedirectToAction(nameof(Index), new { section = "upgrades" });
    }
}