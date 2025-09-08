import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AdminService, User } from '../../services/admin';

@Component({
  selector: 'app-user-management',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './user-management.component.html',
  styleUrls: ['./user-management.component.scss']
})
export class UserManagementComponent implements OnInit {
  users: User[] = [];
  filteredUsers: User[] = [];
  selectedUser: User | null = null;
  showUserModal = false;
  showDeleteModal = false;
  userToDelete: User | null = null;
  searchTerm = '';
  selectedRole = '';

  userForm: FormGroup;
  isEditing = false;

  roles = ['User', 'Admin', 'SuperAdmin'];

  constructor(
    private adminService: AdminService,
    private fb: FormBuilder
  ) {
    this.userForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      role: ['User', Validators.required]
    });
  }

  ngOnInit() {
    this.loadUsers();
  }

  loadUsers() {
    this.adminService.getUsers().subscribe({
      next: (users) => {
        this.users = users;
        this.filteredUsers = users;
        this.applyFilters();
      },
      error: (error) => {
        console.error('Error loading users:', error);
        // Handle error (show toast notification, etc.)
      }
    });
  }

  applyFilters() {
    this.filteredUsers = this.users.filter(user => {
      const matchesSearch = !this.searchTerm ||
        user.name.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(this.searchTerm.toLowerCase());

      const matchesRole = !this.selectedRole || user.role === this.selectedRole;

      return matchesSearch && matchesRole;
    });
  }

  onSearchChange() {
    this.applyFilters();
  }

  onRoleFilterChange() {
    this.applyFilters();
  }

  openCreateModal() {
    this.isEditing = false;
    this.selectedUser = null;
    this.userForm.reset({ role: 'User' });
    this.showUserModal = true;
  }

  openEditModal(user: User) {
    this.isEditing = true;
    this.selectedUser = user;
    this.userForm.patchValue({
      name: user.name,
      email: user.email,
      role: user.role
    });
    this.showUserModal = true;
  }

  closeUserModal() {
    this.showUserModal = false;
    this.userForm.reset();
    this.selectedUser = null;
  }

  saveUser() {
    if (this.userForm.valid) {
      const userData = this.userForm.value;

      if (this.isEditing && this.selectedUser) {
        // Update user
        this.adminService.updateUserRole(this.selectedUser.userId, userData.role).subscribe({
          next: () => {
            this.loadUsers();
            this.closeUserModal();
          },
          error: (error) => {
            console.error('Error updating user:', error);
          }
        });
      } else {
        // Create new user
        this.adminService.createUser(userData).subscribe({
          next: () => {
            this.loadUsers();
            this.closeUserModal();
          },
          error: (error) => {
            console.error('Error creating user:', error);
          }
        });
      }
    }
  }

  openDeleteModal(user: User) {
    this.userToDelete = user;
    this.showDeleteModal = true;
  }

  closeDeleteModal() {
    this.showDeleteModal = false;
    this.userToDelete = null;
  }

  deleteUser() {
    if (this.userToDelete) {
      this.adminService.deleteUser(this.userToDelete.userId).subscribe({
        next: () => {
          this.loadUsers();
          this.closeDeleteModal();
        },
        error: (error) => {
          console.error('Error deleting user:', error);
        }
      });
    }
  }

  getRoleBadgeClass(role: string): string {
    switch (role) {
      case 'SuperAdmin': return 'role-superadmin';
      case 'Admin': return 'role-admin';
      case 'User': return 'role-user';
      default: return 'role-default';
    }
  }

  getRoleCount(role: string): number {
    return this.users.filter(user => user.role === role).length;
  }
}
