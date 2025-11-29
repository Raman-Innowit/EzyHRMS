import { Directive, Input, TemplateRef, ViewContainerRef } from '@angular/core';
import { AuthService } from '../core/core.index';

@Directive({
  // tslint:disable-next-line: directive-selector
  selector: '[hasClaim]'
})
export class HasClaimDirective {
  @Input() set hasClaim(claimType: any) {
    if (this.authService.hasClaim(claimType)) {
      // Add template to DOM
      this.viewContainer.createEmbeddedView(this.templateRef);
    } else {
      // Remove template from DOM
      this.viewContainer.clear();
    }
  }

  constructor(
    private templateRef: TemplateRef<any>,
    private viewContainer: ViewContainerRef,
    private authService:AuthService
  ) { }


// hasClaims(claimType: any, claimValue?: any): boolean {
//   let ret = false;
//   // See if an array of values was passed in.
//   if (typeof claimType === 'string') {
//     ret = this.isClaimValid(claimType, claimValue);
//   } else {
//     const claims: string[] = claimType;
//     if (claims) {
//       // tslint:disable-next-line: prefer-for-of
//       for (let index = 0; index < claims.length; index++) {
//         ret = this.isClaimValid(claims[index]);
//         // If one is successful, then let them in
//         if (ret) {
//           break;
//         }
//       }
//     }
//   }
//   return ret;
// }

// private isClaimValid(claimType: string, claimValue?: string): boolean {
//   let ret = false;
//   let auth:any = null;
//   // Retrieve security object
//   const authStr = localStorage.getItem('authObj');
//   if (authStr) {
//     auth = JSON.parse(authStr);
//     // See if the claim type has a value
//     // *hasClaim="'claimType:value'"
//     if (claimType.indexOf(':') >= 0) {
//       const words: string[] = claimType.split(':');
//       claimType = words[0].toLowerCase();
//       claimValue = words[1];
//     } else {
//       claimType = claimType.toLowerCase();
//       // Either get the claim value, or assume 'true'
//       claimValue = claimValue ? claimValue : 'TRUE';
//     }
//     // Attempt to find the claim
//     ret =
//       auth.claims.find(
//         (c:any) =>
//           c.claimType && c.claimType.toLowerCase() == claimType && c.claimValue == claimValue
//       ) != null;
//   }
//   return ret;
// }




}
