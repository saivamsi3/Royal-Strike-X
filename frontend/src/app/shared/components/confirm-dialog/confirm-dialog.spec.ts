/** Unit tests for ConfirmDialogService and ConfirmDialog modal rendering. */
import { TestBed } from '@angular/core/testing';
import { ConfirmDialogService } from '../../../core/services/confirm-dialog.service';
import { ConfirmDialog } from './confirm-dialog';

describe('ConfirmDialog', () => {
  let service: ConfirmDialogService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ConfirmDialog]
    }).compileComponents();

    service = TestBed.inject(ConfirmDialogService);
  });

  it('should render modal content and resolve true when confirmed', async () => {
    const fixture = TestBed.createComponent(ConfirmDialog);
    const promise = service.confirm({
      title: 'Remove Item',
      message: 'Remove this bat from your cart?',
      confirmText: 'Remove Item',
      cancelText: 'Keep Item'
    });

    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Remove Item');
    expect(el.textContent).toContain('Remove this bat from your cart?');

    const buttons = el.querySelectorAll('button');
    expect(buttons.length).toBe(2);
    buttons[1].click();

    await expect(promise).resolves.toBe(true);
    fixture.detectChanges();
    expect(el.querySelector('[role="dialog"]')).toBeNull();
  });

  it('should resolve false when cancelled', async () => {
    const fixture = TestBed.createComponent(ConfirmDialog);
    const promise = service.confirm('Cancel booking?');

    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const buttons = el.querySelectorAll('button');
    buttons[0].click();

    await expect(promise).resolves.toBe(false);
    fixture.detectChanges();
    expect(el.querySelector('[role="dialog"]')).toBeNull();
  });
});
