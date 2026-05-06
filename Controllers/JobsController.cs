using CareerPathFinal.Contracts.Common;
using CareerPathFinal.Contracts.Job;

namespace CareerPathFinal.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class JobsController(IJobService jobService) : ControllerBase
    {
        private readonly IJobService _jobService = jobService;
        [HttpGet]
        public async Task<IActionResult> GetAllJobs([FromQuery] RequestFilters filters, CancellationToken cancellationToken)
        {
            return Ok(await _jobService.GetAllJobsAsync(User.GetUserId(), filters, cancellationToken));

        }
        [HttpGet("{id}")]

        public async Task<IActionResult> GetJobById(string id, CancellationToken cancellationToken)
        {
            var result = await _jobService.GetJobAsync(id, User.GetUserId(), cancellationToken);
            return result.IsSuccess ? Ok(result) : result.ToProblem();
        }
        [HttpPost]
        public async Task<IActionResult> AddJob([FromBody] JopRequest request, CancellationToken cancellationToken)
        {
            var result = await _jobService.AddJobAsync(User.GetUserId()!, request, cancellationToken);
            return result.IsSuccess ? Ok(result) : result.ToProblem();
        }
    }
}
