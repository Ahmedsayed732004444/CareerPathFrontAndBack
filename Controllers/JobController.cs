using CareerPathFinal.Authentication.Filters;
using CareerPathFinal.Contracts.Common;
using CareerPathFinal.Contracts.Job;
using CareerPathFinal.Abstractions.Consts;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using CareerPathFinal.Extensions;
using CareerPathFinal.Services;

namespace CareerPathFinal.Controllers;

[Authorize]
public class JobController(IJobService jobService, IMembershipUpgradeService membershipUpgradeService) : Controller
{
    private readonly IJobService _jobService = jobService;
    private readonly IMembershipUpgradeService _membershipUpgradeService = membershipUpgradeService;

    // GET /Job  — public (full page OR HTMX partial)
    [HttpGet]
    [AllowAnonymous]
    public async Task<IActionResult> Index(RequestFilters filters, CancellationToken cancellationToken)
    {
        try
        {
            var result = await _jobService.GetAllJobsAsync(User.GetUserId(), filters, cancellationToken);
            var model = result;

            // HTMX request → return only the jobs grid partial
            if (Request.Headers.ContainsKey("HX-Request"))
                return PartialView("_JobsGrid", model);

            return View(model);
        }
        catch (OperationCanceledException)
        {
            // HTMX/client aborted the request — this is expected, do not treat as an error
            return new EmptyResult();
        }
    }

    // GET /Job/Details/{id}
    [HttpGet]
    [AllowAnonymous]
    public async Task<IActionResult> Details(string id, CancellationToken cancellationToken)
    {
        var result = await _jobService.GetJobAsync(id, User.GetUserId(), cancellationToken);
        if (!result.IsSuccess)
            return NotFound();
        return View(result.Value);
    }

    // GET /Job/Create
    [HttpGet]
    public IActionResult Create()
    {
        if (!User.HasClaim(Permissions.Type, Permissions.AddJobs))
            return RedirectToAction("Request", "MembershipUpgrade");
        return View();
    }

    // POST /Job/Create
    [HttpPost]
    [ValidateAntiForgeryToken]
    public async Task<IActionResult> Create(JopRequest request, string? returnUrl, CancellationToken cancellationToken)
    {
        if (!User.HasClaim(Permissions.Type, Permissions.AddJobs))
            return RedirectToAction("Request", "MembershipUpgrade");
        if (!ModelState.IsValid)
            return View(request);

        var result = await _jobService.AddJobAsync(User.GetUserId()!, request, cancellationToken);
        if (!result.IsSuccess)
        {
            ModelState.AddModelError(string.Empty, result.Error.Description);
            return View(request);
        }

        TempData["Success"] = "Job posted successfully!";

        if (!string.IsNullOrEmpty(returnUrl) && Url.IsLocalUrl(returnUrl))
            return Redirect(returnUrl);

        return RedirectToAction(nameof(Index));
    }

    // GET /Job/Edit/{id}
    [HttpGet]
    [HasPermission(Permissions.UpdateJobs)]
    public async Task<IActionResult> Edit(string id, CancellationToken cancellationToken)
    {
        var result = await _jobService.GetJobAsync(id, User.GetUserId(), cancellationToken);
        if (!result.IsSuccess)
            return NotFound();
        return View(result.Value);
    }

    // POST /Job/Edit/{id}
    [HttpPost]
    [ValidateAntiForgeryToken]
    [HasPermission(Permissions.UpdateJobs)]
    public async Task<IActionResult> Edit(string id, JopRequest request, CancellationToken cancellationToken)
    {
        if (!ModelState.IsValid)
            return View(request);

        var result = await _jobService.UpdateJobAsync(User.GetUserId()!, id, request, cancellationToken);
        if (!result.IsSuccess)
        {
            ModelState.AddModelError(string.Empty, result.Error.Description);
            return View(request);
        }

        TempData["Success"] = "Job updated!";
        return RedirectToAction(nameof(Index));
    }

    // POST /Job/Delete/{id}
    [HttpPost]
    [ValidateAntiForgeryToken]
    [HasPermission(Permissions.UpdateJobs)]
    public async Task<IActionResult> Delete(string id, CancellationToken cancellationToken)
    {
        await _jobService.DeleteJobAsync(User.GetUserId()!, id, cancellationToken);
        TempData["Success"] = "Job deleted.";
        return RedirectToAction(nameof(Index));
    }

    // POST /Job/ToggleStatus/{id}
    [HttpPost]
    [ValidateAntiForgeryToken]
    [HasPermission(Permissions.UpdateJobs)]
    public async Task<IActionResult> ToggleStatus(string id, CancellationToken cancellationToken)
    {
        await _jobService.ToggleStatusAsync(User.GetUserId()!, id, cancellationToken);
        return RedirectToAction(nameof(Index));
    }

    // GET /Job/Apply/{id}
    [HttpGet]
    public async Task<IActionResult> Apply(string id, CancellationToken cancellationToken)
    {
        var result = await _jobService.GetJobAsync(id, User.GetUserId(), cancellationToken);
        if (!result.IsSuccess) return NotFound();
        ViewBag.Job = result.Value;
        return View();
    }

    // POST /Job/Apply/{id}
    [HttpPost]
    [ValidateAntiForgeryToken]
    public async Task<IActionResult> Apply(string id, ApplyJobRequest request, CancellationToken cancellationToken)
    {
        var result = await _jobService.ApplyForJobAsync(User.GetUserId()!, id, request, cancellationToken);
        if (!result.IsSuccess)
        {
            ModelState.AddModelError(string.Empty, result.Error.Description);
            return View(request);
        }

        TempData["Success"] = "Application submitted!";
        return RedirectToAction(nameof(Details), new { id });
    }

    // GET /Job/Applicants/{id}
    [HttpGet]
    [HasPermission(Permissions.GetJobApplicants)]
    public async Task<IActionResult> Applicants(string id, RequestFilters filters, CancellationToken cancellationToken)
    {
        var result = await _jobService.GetJobApplicantsAsync(User.GetUserId()!, id, filters, cancellationToken);
        if (!result.IsSuccess)
            return NotFound();

        ViewBag.JobId = id;
        return View(result.Value);
    }
}
