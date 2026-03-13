import { Injectable, computed, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

export type User = { id: number; name: string; email: string; username: string };
export type Post = { id: number; userId: number; title: string; body: string };

@Injectable({ providedIn: 'root' })
export class DataService {
  private usersSig = signal<User[]>([]);
  private postsSig = signal<Post[]>([]);
  private loadingSig = signal(false);
  private errorSig = signal<string | null>(null);
  private selectedUserIdSig = signal<number | null>(null);

  users = computed(() => this.usersSig());
  posts = computed(() => this.postsSig());
  loading = computed(() => this.loadingSig());
  error = computed(() => this.errorSig());
  selectedUserId = computed(() => this.selectedUserIdSig());

  postsForSelectedUser = computed(() => {
    const uid = this.selectedUserIdSig();
    return uid == null ? [] : this.postsSig().filter(p => p.userId === uid);
  });

  constructor(private http: HttpClient) {}

  async loadAll() {
    this.loadingSig.set(true);
    this.errorSig.set(null);
    try {
      const [users, posts] = await Promise.all([
        firstValueFrom(this.http.get<User[]>('https://jsonplaceholder.typicode.com/users')),
        firstValueFrom(this.http.get<Post[]>('https://jsonplaceholder.typicode.com/posts')),
      ]);
      this.usersSig.set(users ?? []);
      this.postsSig.set(posts ?? []);
    } catch {
      this.errorSig.set('Failed to load data');
    } finally {
      this.loadingSig.set(false);
    }
  }

  selectUser(id: number | null) {
    this.selectedUserIdSig.set(id);
  }
}
