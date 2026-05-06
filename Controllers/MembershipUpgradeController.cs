using CareerPathFinal.Authentication.Filters;
using CareerPathFinal.Contracts.Common;
using CareerPathFinal.Contracts.Users;

namespace CareerPathFinal.Controllers;

[Authorize]
public class MembershipUpgradeController(IMembershipUpgradeService membershipUpgradeService) : Controller
{
    private readonly IMembershipUpgradeService _membershipUpgradeService = membershipUpgradeService;

    // GET /MembershipUpgrade/Request
    [HttpGet]
    public IActionResult Request() => View();

    // POST /MembershipUpgrade/Request
    [HttpPost]
    [ValidateAntiForgeryToken]
    public async Task<IActionResult> Request(MembershipUpgradeRequest request, CancellationToken cancellationToken)
    {
        var userId = User.GetUserId();
        var result = await _membershipUpgradeService.RequestMembershipUpgradeAsync(userId!, request, cancellationToken);

        if (!result.IsSuccess)
        {
            ModelState.AddModelError(string.Empty, result.Error.Description);
            return View(request);
        }

        TempData["Success"] = "Your membership upgrade request has been submitted! We'll review it soon.";
        return RedirectToAction(nameof(Status));
    }

    // GET /MembershipUpgrade/Status
    [HttpGet]
    public async Task<IActionResult> Status(RequestFilters filters, CancellationToken cancellationToken)
    {
        // Show only the current user's requests unless they have admin permission
        var result = await _membershipUpgradeService.GetMembershipUpgradeStatusAsync(filters, cancellationToken);
        return View(result.IsSuccess ? result.Value : null);
    }

    // POST /MembershipUpgrade/Approve/{id}
    [HttpPost]
    [ValidateAntiForgeryToken]
    [HasPermission(Permissions.ApproveMembershipUpgradeRequests)]
    public async Task<IActionResult> Approve(string id, CancellationToken cancellationToken)
    {
        var result = await _membershipUpgradeService.ApprovedRequestAsync(id, cancellationToken);
        TempData[result.IsSuccess ? "Success" : "Error"] = result.IsSuccess
            ? "Request approved successfully."
            : result.Error.Description;
        return RedirectToAction(nameof(Status));
    }

    // POST /MembershipUpgrade/Reject/{id}
    [HttpPost]
    [ValidateAntiForgeryToken]
    [HasPermission(Permissions.RejectMembershipUpgradeRequests)]
    public async Task<IActionResult> Reject(string id, CancellationToken cancellationToken)
    {
        var result = await _membershipUpgradeService.RejectedRequestAsync(id, cancellationToken);
        TempData[result.IsSuccess ? "Success" : "Error"] = result.IsSuccess
            ? "Request rejected."
            : result.Error.Description;
        return RedirectToAction(nameof(Status));
    }
}
