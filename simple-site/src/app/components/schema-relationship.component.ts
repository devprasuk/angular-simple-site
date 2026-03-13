import { CommonModule } from '@angular/common';  // ✅ needed for *ngFor
import { Component, Input } from '@angular/core';

type Relationship = {
  left: { name: string; fields: string[] };
  right: { name: string; fields: string[] };
  kind: 'one-to-many' | 'many-to-one' | 'one-to-one' | 'many-to-many';
};

@Component({
  selector: 'app-schema-relationship',
  standalone: true,
  imports: [CommonModule],                       // ✅ CommonModule here
  templateUrl: './schema-relationship.html',
  styleUrls: ['./schema-relationship.scss'],
})
export class SchemaRelationshipComponent {
  @Input() rel: Relationship = {
    left: { name: 'User', fields: ['id: number', 'name: string', 'email: string'] },
    right: { name: 'Post', fields: ['id: number', 'userId: number', 'title: string'] },
    kind: 'one-to-many',
  };
}
