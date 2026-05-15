import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { Game, GamesService } from '../../services/games.service';

@Component({
  selector: 'app-games',
  standalone: false,
  templateUrl: './games.component.html',
  styleUrl: './games.component.css'
})
export class GamesComponent implements OnInit {

  games: Game[] = [];
  gameForm: FormGroup;
  editingId: number | null = null;
  loading = false;
  error = '';
  submitAttempted = false;

  constructor(
    private readonly fb: FormBuilder,
    private readonly gamesService: GamesService
  ) {
    this.gameForm = this.fb.group({
      title: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required, Validators.minLength(3)]
      }),
      description: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required, Validators.minLength(5)]
      }),
      price: new FormControl(0.01, {
        nonNullable: true,
        validators: [Validators.required, Validators.min(0.01)]
      })
    });
  }

  ngOnInit(): void {
    this.loadGames();
  }

  loadGames(): void {
    this.loading = true;
    this.error = '';

    this.gamesService.getAll().subscribe({
      next: (games) => {
        this.games = games;
        this.loading = false;
      },
      error: () => {
        this.error = 'No se pudieron cargar los juegos.';
        this.loading = false;
      }
    });
  }

  submit(): void {
    this.submitAttempted = true;

    if (this.gameForm.invalid) {
      this.gameForm.markAllAsTouched();
      return;
    }

    const payload: Game = this.gameForm.getRawValue();

    const request = this.editingId === null
      ? this.gamesService.create(payload)
      : this.gamesService.update(this.editingId, payload);

    request.subscribe({
      next: () => {
        this.resetForm();
        this.loadGames();
      },
      error: () => {
        this.error = 'No se pudo guardar el juego.';
      }
    });
  }

  edit(game: Game): void {
    this.editingId = game.id ?? null;
    this.submitAttempted = false;
    this.gameForm.patchValue({
      title: game.title,
      description: game.description,
      price: game.price
    });
    this.gameForm.markAsPristine();
    this.gameForm.markAsUntouched();
  }

  remove(id?: number): void {
    if (id === undefined) {
      return;
    }

    this.gamesService.delete(id).subscribe({
      next: () => this.loadGames(),
      error: () => {
        this.error = 'No se pudo eliminar el juego.';
      }
    });
  }

  cancel(): void {
    this.resetForm();
  }

  hasError(controlName: 'title' | 'description' | 'price', errorName: string): boolean {
    const control = this.gameForm.get(controlName);
    if (!control) {
      return false;
    }

    return control.hasError(errorName) && (control.touched || this.submitAttempted);
  }

  isControlInvalid(controlName: 'title' | 'description' | 'price'): boolean {
    const control = this.gameForm.get(controlName);
    if (!control) {
      return false;
    }

    return control.invalid && (control.touched || this.submitAttempted);
  }

  isControlValid(controlName: 'title' | 'description' | 'price'): boolean {
    const control = this.gameForm.get(controlName);
    if (!control) {
      return false;
    }

    return control.valid && (control.touched || this.submitAttempted);
  }

  private resetForm(): void {
    this.editingId = null;
    this.submitAttempted = false;
    this.gameForm.reset({
      title: '',
      description: '',
      price: 0.01
    });
  }

}
