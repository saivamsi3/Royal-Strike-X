/** Site footer with brand, quick navigation and social icons. */
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { APP_NAME, APP_TAGLINE } from '../../../core/constants/app.constants';

/** Global footer shown in the main layout. */
@Component({
  selector: 'app-footer',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './footer.html'
})
export class Footer {
  protected readonly appName = APP_NAME;
  protected readonly tagline = APP_TAGLINE;
  protected readonly year = new Date().getFullYear();
}
