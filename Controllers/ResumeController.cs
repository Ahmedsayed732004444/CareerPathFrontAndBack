using CareerPathFinal.Services;
using CareerPathFinal.Contracts.UserProfile;

namespace CareerPathFinal.Controllers;

[Authorize]
public class ResumeController(
    IParsingService parsingService,
    IMatchService matchService,
    IUserProfileService userProfileService) : Controller
{
    // ──────────────────────────────────────────
    //  Upload CV & Analyze (Parsing + cv_review)
    // ──────────────────────────────────────────

    [HttpGet]
    public IActionResult UploadCv()
    {
        return View();
    }

    [HttpPost]
    [ValidateAntiForgeryToken]
    public async Task<IActionResult> UploadCv(
        UpdateUserProfileCvRequest request,
        CancellationToken cancellationToken)
    {
        if (request.CvFile is null || request.CvFile.Length == 0)
        {
            ModelState.AddModelError(string.Empty, "Please select a CV file to upload.");
            return View();
        }

        var userId = User.GetUserId()!;

        // 1. Save the CV file to the user profile and extract data in one go
        var saveResult = await userProfileService.UpdateCvAsync(userId, request, cancellationToken);
        if (!saveResult.IsSuccess)
        {
            // If the failure was specifically that parsing failed, but file might have saved
            if (saveResult.Error.Code == CareerPathFinal.Errors.ParsingErrors.ParsingFailed.Code)
            {
                TempData["Warning"] = "CV uploaded successfully, but analysis failed. Please try again later.";
                return RedirectToAction("Profile", "Account");
            }
            
            ModelState.AddModelError(string.Empty, saveResult.Error.Description);
            return View();
        }

        // 2. Show the cv_review result
        return View("AnalysisResult", saveResult.Value);
    }

    // ──────────────────────────────────────────
    //  Job Match
    // ──────────────────────────────────────────

    [HttpGet]
    public async Task<IActionResult> Match(CancellationToken cancellationToken)
    {
        var userId = User.GetUserId()!;
        var result = await matchService.GetMatchAsync(userId, cancellationToken);

        if (!result.IsSuccess)
        {
            TempData["Error"] = result.Error.Description;
            return View("MatchResult", null);
        }

        return View("MatchResult", result.Value);
    }
}
