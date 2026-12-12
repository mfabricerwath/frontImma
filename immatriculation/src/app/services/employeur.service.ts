import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface PrsEmployeurDto {
  empSequence: number;
  empAffiliation: number;
  empNom?: string;
  empPrenom?: string;
  empAbrev?: string;
}

@Injectable({ providedIn: 'root' })
export class EmployeurService {
  private http = inject(HttpClient);
 // private baseUrl = 'http://172.16.0.205:8083/api/employeurs';
  private baseUrl = environment.immatriculationApiUrl+'/api/employeurs';

  getByAffiliation(affiliation: number): Observable<PrsEmployeurDto> {
    return this.http.get<PrsEmployeurDto>(
      `${this.baseUrl}/by-affiliation/${affiliation}`
    );
  }

}