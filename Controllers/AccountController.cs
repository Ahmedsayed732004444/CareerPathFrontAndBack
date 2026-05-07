using CareerPathFinal.Contracts.UserProfile;
using CareerPathFinal.Contracts.Users;

namespace CareerPathFinal.Controllers;

[Authorize]
public class AccountController(IUserProfileService userProfileService, IUserService userService) : Controller
{
    private readonly IUserProfileService _userProfileService = userProfileService;
    private readonly IUserService _userService = userService;

    [HttpGet]
    public async Task<IActionResult> Profile(string? userId = null)
    {
        var targetId = userId ?? User.GetUserId()!;
        var profile = await _userProfileService.GetAsync(targetId);
        return View(profile);
    }

    [HttpGet]
    public async Task<IActionResult> EditBasicInfo()
    {
        var profile = await _userProfileService.GetAsync(User.GetUserId()!);
        return View(profile);
    }

    [HttpPost]
    [ValidateAntiForgeryToken]
    public async Task<IActionResult> EditBasicInfo(BasicInfoRequest request, CancellationToken cancellationToken)
    {
        if (!ModelState.IsValid)
            return View();

        var result = await _userProfileService.UpdateBasicInfoAsync(User.GetUserId()!, request, cancellationToken);

        if (!result.IsSuccess)
        {
            ModelState.AddModelError(string.Empty, result.Error.Description);
            return View();
        }

        TempData["Success"] = "Basic info updated successfully!";
        return RedirectToAction(nameof(Profile));
    }

    [HttpGet]
    public async Task<IActionResult> EditEducation()
    {
        var profile = await _userProfileService.GetAsync(User.GetUserId()!);
        return View(profile);
    }

    [HttpPost]
    [ValidateAntiForgeryToken]
    public async Task<IActionResult> EditEducation(EducationRequest request, CancellationToken cancellationToken)
    {
        var result = await _userProfileService.UpdateEducationAsync(User.GetUserId()!, request, cancellationToken);

        if (!result.IsSuccess)
        {
            ModelState.AddModelError(string.Empty, result.Error.Description);
            return View();
        }

        TempData["Success"] = "Education updated!";
        return RedirectToAction(nameof(Profile));
    }

    [HttpGet]
    public async Task<IActionResult> EditSummary()
    {
        var profile = await _userProfileService.GetAsync(User.GetUserId()!);
        return View(profile);
    }

    [HttpPost]
    [ValidateAntiForgeryToken]
    public async Task<IActionResult> EditSummary(SummaryRequest request, CancellationToken cancellationToken)
    {
        var result = await _userProfileService.UpdateSummaryAsync(User.GetUserId()!, request, cancellationToken);

        if (!result.IsSuccess)
        {
            ModelState.AddModelError(string.Empty, result.Error.Description);
            return View();
        }

        TempData["Success"] = "Summary updated!";
        return RedirectToAction(nameof(Profile));
    }

    [HttpGet]
    public IActionResult EditSkills() => View();

    [HttpPost]
    [ValidateAntiForgeryToken]
    public async Task<IActionResult> EditSkills(SkillsRequest request, CancellationToken cancellationToken)
    {
        var result = await _userProfileService.UpdateSkillsAsync(User.GetUserId()!, request, cancellationToken);

        if (!result.IsSuccess)
        {
            ModelState.AddModelError(string.Empty, result.Error.Description);
            return View();
        }

        TempData["Success"] = "Skills updated!";
        return RedirectToAction(nameof(Profile));
    }

    [HttpPost]
    [ValidateAntiForgeryToken]
    public async Task<IActionResult> UploadPicture(UpdateUserProfilePictureRequest request, CancellationToken cancellationToken)
    {
        var result = await _userProfileService.UpdatePictureAsync(User.GetUserId()!, request, cancellationToken);
        TempData[result.IsSuccess ? "Success" : "Error"] = result.IsSuccess ? "Picture updated!" : result.Error.Description;
        return RedirectToAction(nameof(Profile));
    }

    [HttpPost]
    [ValidateAntiForgeryToken]
    public async Task<IActionResult> UploadCv(UpdateUserProfileCvRequest request, CancellationToken cancellationToken)
    {
        var result = await _userProfileService.UpdateCvAsync(User.GetUserId()!, request, cancellationToken);
        TempData[result.IsSuccess ? "Success" : "Error"] = result.IsSuccess ? "CV uploaded!" : result.Error.Description;
        return RedirectToAction(nameof(Profile));
    }

    [HttpPost]
    [ValidateAntiForgeryToken]
    public async Task<IActionResult> DeleteCv(CancellationToken cancellationToken)
    {
        await _userProfileService.DeleteCvAsync(User.GetUserId()!, cancellationToken);
        TempData["Success"] = "CV deleted.";
        return RedirectToAction(nameof(Profile));
    }

    [HttpGet]
    public IActionResult ChangePassword() => View();

    [HttpPost]
    [ValidateAntiForgeryToken]
    public async Task<IActionResult> ChangePassword(ChangePasswordRequest request)
    {
        if (!ModelState.IsValid)
            return View(request);

        var result = await _userService.ChangePasswordAsync(User.GetUserId()!, request);

        if (!result.IsSuccess)
        {
            ModelState.AddModelError(string.Empty, result.Error.Description);
            return View(request);
        }

        TempData["Success"] = "Password changed successfully!";
        return RedirectToAction(nameof(Profile));
    }
}
