using CareerPathFinal.Contracts.Interview;
using Microsoft.EntityFrameworkCore;

namespace CareerPathFinal.Services
{
    public interface IInterviewService
    {
        Task<Result<List<InterviewQuestionResponse>>> GetInterviewQuestionsAsync(string jobId, CancellationToken cancellationToken = default);


        // صحح الإجابات
        Task<Result<InterviewResultResponse>> SubmitInterviewAsync(string jobId, SubmitInterviewRequest request, CancellationToken cancellationToken = default);
      
        }
}
