using CareerPathFinal.Contracts.Common;

namespace CareerPathFinal.Controllers;

[Authorize]
public class RoadmapController(IRoadmapService roadmapService) : Controller
{
    private readonly IRoadmapService _roadmapService = roadmapService;

    [HttpGet]
    public async Task<IActionResult> Index(RequestFilters filters, CancellationToken cancellationToken)
    {
        var userId = User.GetUserId()!;
        var result = await _roadmapService.GetUserRoadmapsAsync(userId, filters, cancellationToken);
        return View(result);
    }

    [HttpGet]
    public async Task<IActionResult> Saved(RequestFilters filters, CancellationToken cancellationToken)
    {
        var userId = User.GetUserId()!;
        var result = await _roadmapService.GetUserSavedRoadmapsAsync(userId, filters, cancellationToken);
        return View(result);
    }

    [HttpGet]
    public async Task<IActionResult> Details(int id, CancellationToken cancellationToken)
    {
        var result = await _roadmapService.GetRoadmapAsync(id, cancellationToken);
        if (!result.IsSuccess)
            return NotFound();
        return View(result.Value);
    }

    [HttpPost]
    [ValidateAntiForgeryToken]
    public async Task<IActionResult> ToggleStatus(int id, string returnAction = "Index")
    {
        var result = await _roadmapService.ToggleStatusAsync(id);

        if (!result.IsSuccess)
            TempData["Error"] = result.Error.Description;
        else
            TempData["Success"] = "Roadmap save status updated.";

        // يرجع لنفس الصفحة اللي جاء منها
        return returnAction == "Saved"
            ? RedirectToAction(nameof(Saved))
            : RedirectToAction(nameof(Index));
    }
}