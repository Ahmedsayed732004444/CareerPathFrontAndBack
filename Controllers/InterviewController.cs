using CareerPathFinal.Contracts.Interview;
using CareerPathFinal.Services;

namespace CareerPathFinal.Controllers;

[Authorize]
public class InterviewController(IInterviewService interviewService, IGenerateQuestionsService generateQuestionsService) : Controller
{
    private readonly IInterviewService _interviewService = interviewService;
    private readonly IGenerateQuestionsService _generateQuestionsService = generateQuestionsService;

    // GET /Interview/Questions/{jobId}  — عرض أسئلة الـ interview
    [HttpGet]
    public async Task<IActionResult> Questions(string id, CancellationToken cancellationToken)
    {
        var result = await _interviewService.GetInterviewQuestionsAsync(id, cancellationToken);
        if (!result.IsSuccess)
            return NotFound();

        ViewBag.JobId = id;
        return View(result.Value);
    }

    // POST /Interview/Submit/{jobId}  — تصحيح الإجابات
    [HttpPost]
    [ValidateAntiForgeryToken]
    public async Task<IActionResult> Submit(string id, SubmitInterviewRequest request, CancellationToken cancellationToken)
    {
        var result = await _interviewService.SubmitInterviewAsync(id, request, cancellationToken);
        if (!result.IsSuccess)
        {
            TempData["Error"] = result.Error.Description;
            return RedirectToAction(nameof(Questions), new { id });
        }

        return View("Result", result.Value);
    }

    // POST /Interview/Generate/{jobId}  — generate أسئلة جديدة (للـ company فقط)
    [HttpPost]
    [ValidateAntiForgeryToken]
    public async Task<IActionResult> Generate(string id, CancellationToken cancellationToken)
    {
        var userId = User.GetUserId()!;
        var result = await _generateQuestionsService.GenerateQuestionsAsync(userId, id, cancellationToken);

        if (!result.IsSuccess)
            TempData["Error"] = result.Error.Description;
        else
            TempData["Success"] = "Interview questions generated successfully!";

        return RedirectToAction("Details", "Job", new { id });
    }
}
