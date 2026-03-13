import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SchemaRelationship } from './schema-relationship';

describe('SchemaRelationship', () => {
  let component: SchemaRelationship;
  let fixture: ComponentFixture<SchemaRelationship>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SchemaRelationship],
    }).compileComponents();

    fixture = TestBed.createComponent(SchemaRelationship);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
