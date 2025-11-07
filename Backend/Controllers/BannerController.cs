using BookStore.DTOs;
using BookStore.Entities;
using BookStore.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

[ApiController]
[Route("api/[controller]")]
public class BannerController : ControllerBase
{
    private readonly IBannerService _bannerService;
    public BannerController(IBannerService bannerService)
    {
        _bannerService = bannerService;
    }

    [HttpGet]
    [Authorize(Roles = "SuperAdmin,Admin")]
    public async Task<IActionResult> GetAllBanners()
    {
        var banners = await _bannerService.GetAllBannersAsync();
        return Ok(banners);
    }

    [HttpGet("active")]
    public async Task<IActionResult> GetActiveBanners()
    {
        var banners = await _bannerService.GetActiveBannersAsync();
        return Ok(banners);
    }

    [HttpGet("inactive")]
    [Authorize(Roles = "SuperAdmin,Admin")]
    public async Task<IActionResult> GetInactiveBanners()
    {
        var banners = await _bannerService.GetInactiveBannersAsync();
        return Ok(banners);
    }

    [HttpGet("released")]
    public async Task<IActionResult> GetNewlyReleasedBooksBanners()
    {
        var banners = await _bannerService.GetNewlyReleasedBooksBannersAsync();
        return Ok(banners);
    }

    [HttpGet("{id}")]
    [Authorize(Roles = "SuperAdmin,Admin")]
    public async Task<IActionResult> GetBannerById(int id)
    {
        var banner = await _bannerService.GetBannerByIdAsync(id);
        if (banner == null)
            return NotFound();
        return Ok(banner);
    }

    [HttpPost]
    [Authorize(Roles = "SuperAdmin,Admin")]
    public async Task<IActionResult> CreateBanner(BannerCreateDTO bannerCreateDto)
    {
        var banner = new Banner
        {
            BannerTitle = bannerCreateDto.BannerTitle,
            BannerDescription = bannerCreateDto.BannerDescription,
            StartDate = bannerCreateDto.StartDate,
            EndDate = bannerCreateDto.EndDate
        };

        var createdBanner = await _bannerService.CreateBannerAsync(banner);
        return CreatedAtAction(nameof(GetBannerById), new { id = createdBanner.BannerId }, createdBanner);
    }

    [HttpPut("{id}")]
    [Authorize(Roles = "SuperAdmin,Admin")]
    public async Task<IActionResult> UpdateBanner(int id, BannerUpdateDTO bannerUpdateDto)
    {
        try
        {
            var existingBanner = await _bannerService.GetBannerByIdAsync(id);
            if (existingBanner == null)
                return NotFound();

            existingBanner.BannerTitle = bannerUpdateDto.BannerTitle;
            existingBanner.BannerDescription = bannerUpdateDto.BannerDescription;
            existingBanner.StartDate = bannerUpdateDto.StartDate;
            existingBanner.EndDate = bannerUpdateDto.EndDate;

            await _bannerService.UpdateBannerAsync(id, existingBanner);
            return NoContent();
        }
        catch (ArgumentException ex)
        {
            return BadRequest(ex.Message);
        }
        catch (InvalidOperationException ex)
        {
            return NotFound(ex.Message);
        }
    }

    [HttpDelete("{id}")]
    [Authorize(Roles = "SuperAdmin,Admin")]
    public async Task<IActionResult> DeleteBanner(int id)
    {
        try
        {
            await _bannerService.DeleteBannerAsync(id);
            return NoContent();
        }
        catch (InvalidOperationException)
        {
            return NotFound();
        }
    }
}