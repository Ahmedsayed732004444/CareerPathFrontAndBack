using CareerPathFinal.Contracts.JobApplication;

namespace CareerPathFinal.Controllers;

[Authorize]
public class JobApplicationController(IJobApplicationService jobApplicationService) : Controller
{
    private readonly IJobApplicationService _jobApplicationService = jobApplicationService;

    [HttpGet]
    public async Task<IActionResult> Index()
    {
        var applications = await _jobApplicationService.GetJobApplicationsUserAsync(User.GetUserId()!);
        return View(applications);
    }

    [HttpGet]
    public IActionResult Create() => View();

    [HttpPost]
    [ValidateAntiForgeryToken]
    public async Task<IActionResult> Create(JobApplicationRequest request, CancellationToken cancellationToken)
    {
        if (!ModelState.IsValid)
            return View(request);

        await _jobApplicationService.AddJobApplicationAsync(User.GetUserId()!, request, cancellationToken);
        TempData["Success"] = "Application added successfully!";
        return RedirectToAction(nameof(Index));
    }

    [HttpGet]
    public async Task<IActionResult> Details(string id, CancellationToken cancellationToken)
    {
        var result = await _jobApplicationService.GetJobApplicationAsync(User.GetUserId()!, id, cancellationToken);

        if (!result.IsSuccess)
            return NotFound();

        return View(result.Value);
    }

    [HttpGet]
    public async Task<IActionResult> Edit(string id, CancellationToken cancellationToken)
    {
        var result = await _jobApplicationService.GetJobApplicationAsync(User.GetUserId()!, id, cancellationToken);

        if (!result.IsSuccess)
            return NotFound();

        return View(result.Value);
    }

    [HttpPost]
    [ValidateAntiForgeryToken]
    public async Task<IActionResult> Edit(string id, JobApplicationRequest request, CancellationToken cancellationToken)
    {
        if (!ModelState.IsValid)
        {
            // Re-fetch to redisplay the form with the existing Id
            var existing = await _jobApplicationService.GetJobApplicationAsync(User.GetUserId()!, id, cancellationToken);
            if (!existing.IsSuccess) return NotFound();
            return View(existing.Value);
        }

        var result = await _jobApplicationService.UpdateJobApplicationAsync(User.GetUserId()!, id, request, cancellationToken);

        if (!result.IsSuccess)
        {
            ModelState.AddModelError(string.Empty, result.Error.Description);
            var existing = await _jobApplicationService.GetJobApplicationAsync(User.GetUserId()!, id, cancellationToken);
            if (!existing.IsSuccess) return NotFound();
            return View(existing.Value);
        }

        TempData["Success"] = "Application updated!";
        return RedirectToAction(nameof(Index));
    }

    [HttpPost]
    [ValidateAntiForgeryToken]
    public async Task<IActionResult> Delete(string id, CancellationToken cancellationToken)
    {
        await _jobApplicationService.DeleteJobApplicationAsync(User.GetUserId()!, id, cancellationToken);
        TempData["Success"] = "Application deleted.";
        return RedirectToAction(nameof(Index));
    }
}
