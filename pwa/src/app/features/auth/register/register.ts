import { Component, OnInit, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ApiService, UserRegisterDTO } from '../../../core/services/api';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './register.html',
  styleUrl: './register.scss'
})
export class RegisterComponent implements OnInit {
  userData: UserRegisterDTO = {
    name: '',
    email: '',
    password: ''
  };
  errorMessage = signal('');
  loading = signal(false);

  constructor(private apiService: ApiService, private router: Router) {}

  ngOnInit() {
    this.apiService.prewarmServer();
  }

  onSubmit() {
    if (!this.userData.name || !this.userData.email || !this.userData.password) {
      this.errorMessage.set('Please fill in all fields');
      return;
    }

    this.loading.set(true);
    this.errorMessage.set('');

    this.apiService.register(this.userData).subscribe({
      next: () => {
        this.router.navigate(['/overview']);
      },
      error: (err) => {
        this.loading.set(false);
        if (err.status === 0 || err.status === 504) {
          this.errorMessage.set('Server is waking up from sleep. Please wait a few seconds and click Register again.');
        } else {
          const msg = typeof err.error === 'string'
            ? err.error
            : (err.error?.message || err.message || 'Error during registration. Please try again.');
          this.errorMessage.set(msg);
        }
        console.error('Registration error:', err);
      }
    });
  }
}
