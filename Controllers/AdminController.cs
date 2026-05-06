using CareerPathFinal.Contracts.Common;
using CareerPathFinal.Contracts.Users;
using CareerPathFinal.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CareerPathFinal.Controllers;

[Authorize(Roles = "Admin")]
public class AdminController(
    IUserService userService,
    IRoleService roleService,
    IJobService jobService,
    IMembershipUpgradeService membershipUpgradeService) : Controller
{
    private readonly IUserService _userService = userService;
    private readonly IRoleService _roleService = roleService;
    private readonly IJobService _jobService = jobService;
    private readonly IMembershipUpgradeService _membershipUpgradeService = membershipUpgradeService;

    public async Task<IActionResult> Index(CancellationToken cancellationToken)
    {
        // Optimization: Only load essential counts for the initial dashboard overview
        ViewBag.TotalUsers = await _userService.GetCountAsync(cancellationToken);
        ViewBag.TotalRoles = await _roleService.GetCountAsync(cancellationToken);
        
        var jobs = await _jobService.GetAllJobsAsync(null, new RequestFilters { PageSize = 1 }, cancellationToken);
        ViewBag.TotalJobs = jobs.TotalCount;

        var upgrades = await _membershipUpgradeService.GetMembershipUpgradeStatusAsync(new RequestFilters { PageSize = 1 }, cancellationToken);
        ViewBag.PendingUpgrades = upgrades.IsSuccess ? upgrades.Value.TotalCount : 0;

        return View();
    }

    [HttpGet]
    public async Task<IActionResult> UsersSection(RequestFilters filters, CancellationToken cancellationToken)
    {
        filters = filters with { PageSize = 10 };
        var users = await _userService.GetAllAsync(cancellationToken);
        return PartialView("_UsersPartial", users.Take(10));
    }

    [HttpGet]
    public async Task<IActionResult> RolesSection(CancellationToken cancellationToken)
    {
        var roles = await _roleService.GetAllAsync(includeDisabled: true, cancellationToken: cancellationToken);
        return PartialView("_RolesPartial", roles);
    }

    [HttpGet]
    public async Task<IActionResult> JobsSection(RequestFilters filters, CancellationToken cancellationToken)
    {
        filters = filters with { PageSize = 10 };
        var jobs = await _jobService.GetAllJobsAsync(null, filters, cancellationToken);
        return PartialView("_JobsPartial", jobs.Items);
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
        return RedirectToAction(nameof(Index));
    }

    [HttpPost]
    [ValidateAntiForgeryToken]
    public async Task<IActionResult> RejectUpgrade(string id, CancellationToken cancellationToken)
    {
        var result = await _membershipUpgradeService.RejectedRequestAsync(id, cancellationToken);
        TempData["Success"] = result.IsSuccess ? "Request rejected." : result.Error.Description;
        return RedirectToAction(nameof(Index));
    }
}
