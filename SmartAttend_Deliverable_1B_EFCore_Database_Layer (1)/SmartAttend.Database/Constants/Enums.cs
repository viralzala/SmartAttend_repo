namespace SmartAttend.Database.Constants;

public enum TenantStatus { Trial, Active, Suspended, Cancelled, Expired }
public enum UserType { SuperAdmin, TenantAdmin, HrAdmin, PayrollAdmin, Manager, Employee, Auditor }
public enum UserStatus { Active, Locked, Disabled }
public enum EmploymentStatus { Active, Inactive, Suspended, Resigned, Terminated, Retired }
public enum AttendanceEventType { CheckIn, CheckOut, BreakIn, BreakOut }
public enum AttendanceMethod { FaceLiveness, Face, Gps, Manual, Kiosk }
public enum VerificationResult { Pending, Success, Failed, Rejected, Review }
public enum PayrollStatus { Draft, Calculating, Calculated, Approved, Locked, Failed }
