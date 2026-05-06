using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using CareerPathFinal.Authentication.Filters;
using CareerPathFinal.Abstractions.Consts;
using CareerPathFinal.Contracts.Common;
using CareerPathFinal.Services;

namespace CareerPathFinal.Controllers;

[Authorize]
public class CompanyController(IJobService jobService) : Controller
{
    private readonly IJobService _jobService = jobService;

    private string? CompanyId => User.GetUserId();

    // GET /Company/Dashboard
    [HttpGet]
    public async Task<IActionResult> Dashboard(CancellationToken cancellationToken)
    {
        if (!User.HasClaim(Permissions.Type, Permissions.AddJobs))
            return RedirectToAction("Request", "MembershipUpgrade");

        var jobs = await _jobService.GetCompanyJobsAsync(CompanyId!, CompanyId, new RequestFilters { PageSize = 1000 }, cancellationToken);
        var jobList = jobs.Items ?? new List<CareerPathFinal.Contracts.Job.JobResponse>();

        ViewBag.Jobs       = jobList;
        ViewBag.TotalJobs  = jobList.Count;
        ViewBag.ActiveJobs = jobList.Count(j => j.IsActive);
        ViewBag.ClosedJobs = jobList.Count(j => !j.IsActive);

        return View();
    }

    // GET /Company/Applicants/{id}  ← "id" matches default MVC route {controller}/{action}/{id}
    [HttpGet]
    public async Task<IActionResult> Applicants(string id, RequestFilters filters, CancellationToken cancellationToken)
    {
        if (!User.HasClaim(Permissions.Type, Permissions.AddJobs))
            return RedirectToAction("Request", "MembershipUpgrade");

        var jobResult = await _jobService.GetJobAsync(id, CompanyId, cancellationToken);
        if (!jobResult.IsSuccess) return NotFound();

        var applicants = await _jobService.GetJobApplicantsAsync(CompanyId!, id, filters, cancellationToken);
        if (!applicants.IsSuccess) return NotFound();

        ViewBag.Job = jobResult.Value;
        return View(applicants.Value);
    }

    // POST /Company/ToggleStatus/{id}
    [HttpPost]
    [ValidateAntiForgeryToken]
    public async Task<IActionResult> ToggleStatus(string id, CancellationToken cancellationToken)
    {
        if (!User.HasClaim(Permissions.Type, Permissions.AddJobs))
            return Forbid();
        await _jobService.ToggleStatusAsync(CompanyId!, id, cancellationToken);
        TempData["Success"] = "Job status updated.";
        return RedirectToAction(nameof(Dashboard));
    }

    // POST /Company/DeleteJob/{id}
    [HttpPost]
    [ValidateAntiForgeryToken]
    public async Task<IActionResult> DeleteJob(string id, CancellationToken cancellationToken)
    {
        if (!User.HasClaim(Permissions.Type, Permissions.AddJobs))
            return Forbid();
        await _jobService.DeleteJobAsync(CompanyId!, id, cancellationToken);
        TempData["Success"] = "Job deleted.";
        return RedirectToAction(nameof(Dashboard));
    }
}
