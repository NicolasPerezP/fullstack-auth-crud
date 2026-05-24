using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;
using UserManagement.Api.Models;
using UserManagement.Application.Exceptions;

namespace UserManagement.Api.Filters;

public class GlobalExceptionFilter : IExceptionFilter
{
    private readonly ILogger<GlobalExceptionFilter> _logger;

    public GlobalExceptionFilter(ILogger<GlobalExceptionFilter> logger)
    {
        _logger = logger;
    }

    public void OnException(ExceptionContext context)
    {
        _logger.LogError(context.Exception,
            "Unhandled exception for {Method} {Path}: {Message}",
            context.HttpContext.Request.Method,
            context.HttpContext.Request.Path,
            context.Exception.Message);

        var (statusCode, message) = context.Exception switch
        {
            NotFoundException ex    => (StatusCodes.Status404NotFound,    ex.Message),
            ConflictException ex    => (StatusCodes.Status409Conflict,    ex.Message),
            UnauthorizedException ex => (StatusCodes.Status401Unauthorized, ex.Message),
            ForbiddenException ex   => (StatusCodes.Status403Forbidden,   ex.Message),
            AppValidationException ex => (StatusCodes.Status400BadRequest, ex.Message),
            _                       => (StatusCodes.Status500InternalServerError,
                                        "An unexpected error occurred. Please try again.")
        };

        context.Result = new ObjectResult(ApiResponse<object>.Fail(message))
        {
            StatusCode = statusCode
        };
        context.ExceptionHandled = true;
    }
}
