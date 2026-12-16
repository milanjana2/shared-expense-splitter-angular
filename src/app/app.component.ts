import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';

interface Member {
  id: number;
  name: string;
}

interface Expense {
  id: number;
  title: string;
  amount: number;
  paidBy: number;
  date: string;
  splitBetween: number[];
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent implements OnInit {
  page = 'dashboard';

  menu = [
    { id: 'dashboard', name: 'Dashboard', icon: '▦' },
    { id: 'members', name: 'Members', icon: '♙' },
    { id: 'balances', name: 'Balances', icon: '₹' },
    { id: 'history', name: 'History', icon: '◷' },
    { id: 'profile', name: 'Profile', icon: '◎' }
  ];

  members: Member[] = [
    { id: 1, name: 'Milan' },
    { id: 2, name: 'Rahul' },
    { id: 3, name: 'Amit' }
  ];
  expenses: Expense[] = [];

  newMember = '';
  expenseTitle = '';
  expenseAmount: number | null = null;
  paidBy: number | null = null;
  selectedMembers: number[] = [1, 2, 3];

  ngOnInit(): void {
    try {
      const savedMembers = localStorage.getItem('split_members');
      const savedExpenses = localStorage.getItem('split_expenses');
      if (savedMembers) this.members = JSON.parse(savedMembers) as Member[];
      if (savedExpenses) this.expenses = JSON.parse(savedExpenses) as Expense[];
      this.selectedMembers = this.members.map(member => member.id);
    } catch {
      this.members = [{ id: 1, name: 'Milan' }, { id: 2, name: 'Rahul' }, { id: 3, name: 'Amit' }];
      this.expenses = [];
      this.selectedMembers = this.members.map(member => member.id);
    }
  }

  get pageTitle(): string {
    return this.menu.find(item => item.id === this.page)?.name ?? 'Dashboard';
  }

  get totalExpense(): number {
    return this.expenses.reduce((sum, expense) => sum + expense.amount, 0);
  }

  get averageExpense(): number {
    return this.expenses.length ? this.totalExpense / this.expenses.length : 0;
  }

  saveData(): void {
    localStorage.setItem('split_members', JSON.stringify(this.members));
    localStorage.setItem('split_expenses', JSON.stringify(this.expenses));
  }

  addMember(): void {
    const name = this.newMember.trim();
    if (!name) return alert('Please enter a member name.');
    if (this.members.some(member => member.name.toLowerCase() === name.toLowerCase())) {
      return alert('This member already exists.');
    }
    const member = { id: Date.now(), name };
    this.members = [...this.members, member];
    this.selectedMembers = [...this.selectedMembers, member.id];
    this.newMember = '';
    this.saveData();
  }

  deleteMember(id: number): void {
    const used = this.expenses.some(expense =>
      expense.paidBy === id || expense.splitBetween.includes(id)
    );
    if (used) return alert('This member is linked to an expense. Delete the related expense first.');
    this.members = this.members.filter(member => member.id !== id);
    this.selectedMembers = this.selectedMembers.filter(memberId => memberId !== id);
    this.saveData();
  }

  toggleMember(id: number, checked: boolean): void {
    this.selectedMembers = checked
      ? [...this.selectedMembers, id]
      : this.selectedMembers.filter(memberId => memberId !== id);
  }

  addExpense(): void {
    const title = this.expenseTitle.trim();
    const amount = Number(this.expenseAmount);

    if (!title) return alert('Please enter an expense name.');
    if (!Number.isFinite(amount) || amount <= 0) return alert('Please enter a valid amount.');
    if (this.paidBy === null || !this.members.some(member => member.id === this.paidBy)) {
      return alert('Please select who paid.');
    }
    if (this.selectedMembers.length === 0) return alert('Select at least one member to split the expense.');

    const expense: Expense = {
      id: Date.now(),
      title,
      amount,
      paidBy: this.paidBy,
      date: new Date().toLocaleDateString(),
      splitBetween: [...this.selectedMembers]
    };
    this.expenses = [expense, ...this.expenses];
    this.expenseTitle = '';
    this.expenseAmount = null;
    this.paidBy = null;
    this.saveData();
  }

  deleteExpense(id: number): void {
    this.expenses = this.expenses.filter(expense => expense.id !== id);
    this.saveData();
  }

  getMemberName(id: number): string {
    return this.members.find(member => member.id === id)?.name ?? 'Unknown member';
  }

  getBalance(memberId: number): number {
    let paid = 0;
    let share = 0;
    for (const expense of this.expenses) {
      if (expense.paidBy === memberId) paid += expense.amount;
      if (expense.splitBetween.includes(memberId)) {
        share += expense.amount / expense.splitBetween.length;
      }
    }
    return paid - share;
  }

  formatCurrency(value: number): string {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2
    }).format(value);
  }

  resetDemoData(): void {
    if (!confirm('Clear all expenses and restore the sample members?')) return;
    this.members = [{ id: 1, name: 'Milan' }, { id: 2, name: 'Rahul' }, { id: 3, name: 'Amit' }];
    this.expenses = [];
    this.selectedMembers = this.members.map(member => member.id);
    this.saveData();
  }
}