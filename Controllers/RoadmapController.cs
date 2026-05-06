using CareerPathFinal.Contracts.Common;
using CareerPathFinal.Services;

namespace CareerPathFinal.Controllers;

[Authorize]
public class RoadmapController(IRoadmapService roadmapService) : Controller
{
    private readonly IRoadmapService _roadmapService = roadmapService;

    // GET /Roadmap  — كل الـ roadmaps الخاصة باليوزر
    [HttpGet]
    public async Task<IActionResult> Index(RequestFilters filters, CancellationToken cancellationToken)
    {
        var userId = User.GetUserId()!;
        var result = await _roadmapService.GetUserRoadmapsAsync(userId, filters, cancellationToken);
        return View(result.IsSuccess ? result.Value : null);
    }

    // GET /Roadmap/Saved  — الـ roadmaps المحفوظة
    [HttpGet]
    public async Task<IActionResult> Saved(RequestFilters filters, CancellationToken cancellationToken)
    {
        var userId = User.GetUserId()!;
        var result = await _roadmapService.GetUserSavedRoadmapsAsync(userId, filters, cancellationToken);
        return View(result.IsSuccess ? result.Value : null);
    }

    // GET /Roadmap/Details/{id}
    [HttpGet]
    public async Task<IActionResult> Details(int id, CancellationToken cancellationToken)
    {
        var result = await _roadmapService.GetRoadmapAsync(id, cancellationToken);
        if (!result.IsSuccess)
            return NotFound();
        return View(result.Value);
    }

    // POST /Roadmap/ToggleStatus/{id}
    [HttpPost]
    [ValidateAntiForgeryToken]
    public async Task<IActionResult> ToggleStatus(int id)
    {
        var result = await _roadmapService.ToggleStatus(id);
        if (!result.IsSuccess)
            TempData["Error"] = result.Error.Description;
        else
            TempData["Success"] = "Roadmap save status updated.";

        return RedirectToAction(nameof(Index));
    }
}
