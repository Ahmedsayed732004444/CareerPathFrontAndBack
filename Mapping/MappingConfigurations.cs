using CareerPathFinal.Contracts.Job;
using CareerPathFinal.Contracts.UserProfile;
using CareerPathFinal.Contracts.Users;

namespace CareerPathFinal.Mapping;

public class MappingConfigurations : IRegister
{
    public void Register(TypeAdapterConfig config)
    {
        config.NewConfig<RegisterRequest, ApplicationUser>()
            .Map(dest => dest.UserName, src => src.Email);

        config.NewConfig<JobSubmission, ApplyJobResponse>()
            .Map(dest => dest.ApplicantionId, src => src.ApplicantId)
            .Map(dest => dest.ApplicantName, src => src.ApplicationUser != null
                ? $"{src.ApplicationUser.FirstName} {src.ApplicationUser.LastName}".Trim()
                : "Unknown")
            .Map(dest => dest.ApplicantEmail, src => src.ApplicationUser != null
                ? src.ApplicationUser.Email
                : "");

        config.NewConfig<UserProfile, UserProfileResponse>()
             .Map(dest => dest.FullName, src => $"{src.ApplicationUser.FirstName} {src.ApplicationUser.LastName}")
             .Map(dest => dest.Email, src => src.ApplicationUser.Email)
             .Map(dest => dest.Skills, src => src.Skills.Select(s => s.Name));

        config.NewConfig<UserProfile, BasicInfoRequest>();
        config.NewConfig<EducationRequest, UserProfile>();

        config.NewConfig<(ApplicationUser user, IList<string> roles), UserResponse>()
           .Map(dest => dest, src => src.user)
           .Map(dest => dest.Roles, src => src.roles);

        config.NewConfig<CreateUserRequest, ApplicationUser>()
            .Map(dest => dest.UserName, src => src.Email)
            .Map(dest => dest.EmailConfirmed, src => true);

        config.NewConfig<UpdateUserRequest, ApplicationUser>()
            .Map(dest => dest.UserName, src => src.Email)
            .Map(dest => dest.NormalizedUserName, src => src.Email.ToUpper());
    }
}
