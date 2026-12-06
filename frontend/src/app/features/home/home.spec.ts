import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Home } from './home';

const CONTRIBUTORS_URL = 'https://api.github.com/repos/raze0017/TriageList/contributors';

describe('Home', () => {
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Home],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('renders landing headline and submits early access form', async () => {
    const fixture = TestBed.createComponent(Home);
    await fixture.whenStable();

    const req = httpMock.expectOne(CONTRIBUTORS_URL);
    req.flush([]);
    await fixture.whenStable();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Resume triage, simplified.');
    expect(el.textContent).toContain('Get early access when we launch.');

    fixture.componentInstance.emailControl.setValue('hr@company.com');
    fixture.componentInstance.handleSubmit();
    await fixture.whenStable();

    expect(el.textContent).toContain('Early access request received');
  });

  it('renders up to 5 contributors from GitHub API', async () => {
    const fixture = TestBed.createComponent(Home);
    await fixture.whenStable();

    const mockContributors = Array.from({ length: 7 }, (_, i) => ({
      id: i + 1,
      login: `dev-${i + 1}`,
      avatar_url: `https://avatars.githubusercontent.com/u/${i + 1}`,
      html_url: `https://github.com/dev-${i + 1}`,
    }));

    const req = httpMock.expectOne(CONTRIBUTORS_URL);
    req.flush(mockContributors);
    await fixture.whenStable();

    const el = fixture.nativeElement as HTMLElement;
    const avatarImages = el.querySelectorAll('img[width="42"]');
    expect(avatarImages.length).toBe(5);
  });

  it('handles non-array or failed contributor responses gracefully', async () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined);

    const fixture = TestBed.createComponent(Home);
    await fixture.whenStable();

    const req = httpMock.expectOne(CONTRIBUTORS_URL);
    req.flush({ message: 'API rate limit exceeded' }, { status: 403, statusText: 'Forbidden' });
    await fixture.whenStable();

    expect(fixture.componentInstance.contributors()).toEqual([]);
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelectorAll('img[width="42"]').length).toBe(0);

    consoleSpy.mockRestore();
  });
});
