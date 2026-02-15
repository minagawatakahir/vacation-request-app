import { Database } from 'sql.js';
import { VacationRequest, VacationRequestStatus, VacationRequestType } from '../models/vacation-request';
import { saveDatabase } from '../db/database';

interface VacationRequestRow {
  id: string;
  employee_id: string;
  type: string;
  start_date: string;
  end_date: string;
  reason: string | null;
  status: string;
  approved_by: string | null;
  rejection_reason: string | null;
  created_at: string;
  updated_at: string;
}

/**
 * VacationRequestRepository
 * SQLiteデータベース（sql.js）へのアクセスを管理
 */
export class VacationRequestRepository {
  constructor(private db: Database) {}

  /**
   * Create a new vacation request
   */
  create(request: VacationRequest): VacationRequest {
    const stmt = `
      INSERT INTO vacation_requests (
        id, employee_id, type, start_date, end_date, reason,
        status, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    this.db.run(stmt, [
      request.id,
      request.employeeId,
      request.type,
      request.startDate,
      request.endDate,
      request.reason || null,
      request.status,
      request.createdAt,
      request.updatedAt,
    ]);

    saveDatabase();
    return request;
  }

  /**
   * Get vacation request by ID
   */
  findById(id: string): VacationRequest | null {
    const stmt = this.db.prepare('SELECT * FROM vacation_requests WHERE id = ?');
    stmt.bind([id]);
    
    if (stmt.step()) {
      const row = stmt.getAsObject() as unknown as VacationRequestRow;
      stmt.free();
      return this.mapRowToRequest(row);
    }
    
    stmt.free();
    return null;
  }

  /**
   * Get all vacation requests by employee ID
   */
  findByEmployeeId(employeeId: string): VacationRequest[] {
    const stmt = this.db.prepare(
      'SELECT * FROM vacation_requests WHERE employee_id = ? ORDER BY created_at DESC'
    );
    stmt.bind([employeeId]);
    
    const rows: VacationRequest[] = [];
    while (stmt.step()) {
      const row = stmt.getAsObject() as unknown as VacationRequestRow;
      rows.push(this.mapRowToRequest(row));
    }
    
    stmt.free();
    return rows;
  }

  /**
   * Get all pending vacation requests
   */
  findByStatus(status: VacationRequestStatus): VacationRequest[] {
    const stmt = this.db.prepare(
      'SELECT * FROM vacation_requests WHERE status = ? ORDER BY created_at DESC'
    );
    stmt.bind([status]);
    
    const rows: VacationRequest[] = [];
    while (stmt.step()) {
      const row = stmt.getAsObject() as unknown as VacationRequestRow;
      rows.push(this.mapRowToRequest(row));
    }
    
    stmt.free();
    return rows;
  }

  /**
   * Update vacation request status
   */
  updateStatus(
    id: string,
    status: VacationRequestStatus,
    approvedBy?: string,
    rejectionReason?: string
  ): VacationRequest | null {
    const request = this.findById(id);
    if (!request) {
      return null;
    }

    const now = new Date().toISOString();
    const stmt = `
      UPDATE vacation_requests
      SET status = ?, approved_by = ?, rejection_reason = ?, updated_at = ?
      WHERE id = ?
    `;

    this.db.run(stmt, [status, approvedBy || null, rejectionReason || null, now, id]);
    saveDatabase();

    return this.findById(id);
  }

  /**
   * Get all vacation requests
   */
  findAll(): VacationRequest[] {
    const stmt = this.db.prepare('SELECT * FROM vacation_requests ORDER BY created_at DESC');
    
    const rows: VacationRequest[] = [];
    while (stmt.step()) {
      const row = stmt.getAsObject() as unknown as VacationRequestRow;
      rows.push(this.mapRowToRequest(row));
    }
    
    stmt.free();
    return rows;
  }

  /**
   * Map database row to VacationRequest interface
   */
  private mapRowToRequest(row: VacationRequestRow): VacationRequest {
    return {
      id: row.id,
      employeeId: row.employee_id,
      type: row.type as VacationRequestType,
      startDate: row.start_date,
      endDate: row.end_date,
      reason: row.reason || undefined,
      status: row.status as VacationRequestStatus,
      approvedBy: row.approved_by || undefined,
      rejectionReason: row.rejection_reason || undefined,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }
}
