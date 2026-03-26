import Map "mo:core/Map";
import Text "mo:core/Text";
import Nat "mo:core/Nat";
import Float "mo:core/Float";
import Time "mo:core/Time";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";
import MixinStorage "blob-storage/Mixin";
import Storage "blob-storage/Storage";

actor {
  // COMPONENTS
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);
  include MixinStorage();

  // ── Legacy types kept for upgrade compatibility ──────────────────────────
  type LegacyProduct = {
    id : Nat;
    name : Text;
    description : Text;
    price : Float;
    images : [Storage.ExternalBlob];
    category : Text;
    stock : Nat;
    createdAt : Int;
  };

  type LegacyOrderItem = {
    productId : Nat;
    quantity : Nat;
    unitPrice : Float;
  };

  type LegacyOrder = {
    id : Nat;
    items : [LegacyOrderItem];
    customerName : Text;
    customerEmail : Text;
    customerAddress : Text;
    total : Float;
    status : Text;
    createdAt : Int;
  };

  type LegacyUserProfile = {
    name : Text;
  };

  // Legacy stable vars -- preserved so upgrade does not discard them
  var productIdCounter = 0;
  var orderIdCounter = 0;
  let products = Map.empty<Nat, LegacyProduct>();
  let orders = Map.empty<Nat, LegacyOrder>();
  let userProfiles = Map.empty<Principal, LegacyUserProfile>();

  // ── Institution types ────────────────────────────────────────────────────
  public type BranchIntake = {
    branchName : Text;
    approvedIntake : Nat;
  };

  public type Institution = {
    id : Nat;
    institutionName : Text;
    institutionType : Text;
    establishedYear : Nat;
    address : Text;
    city : Text;
    state : Text;
    pincode : Text;
    phone : Text;
    alternatePhone : Text;
    email : Text;
    website : Text;
    principalName : Text;
    principalPhone : Text;
    principalEmail : Text;
    accreditationStatus : Text;
    naacGrade : Text;
    departments : [Text];
    coursesOffered : [Text];
    registrationNumber : Text;
    registrationDate : Text;
    registeredBody : Text;
    aicteApprovalNumber : Text;
    aicteApprovalYear : Nat;
    aicteApprovalStatus : Text;
    affiliatedUniversity : Text;
    affiliationNumber : Text;
    affiliationType : Text;
    affiliationValidUntil : Nat;
    totalSanctionedIntake : Nat;
    branchIntakes : [BranchIntake];
    submittedAt : Int;
  };

  var institutionIdCounter = 0;
  let institutions = Map.empty<Nat, Institution>();

  // ── Institution APIs ─────────────────────────────────────────────────────
  public shared func submitInstitution(
    institutionName : Text,
    institutionType : Text,
    establishedYear : Nat,
    address : Text,
    city : Text,
    state : Text,
    pincode : Text,
    phone : Text,
    alternatePhone : Text,
    email : Text,
    website : Text,
    principalName : Text,
    principalPhone : Text,
    principalEmail : Text,
    accreditationStatus : Text,
    naacGrade : Text,
    departments : [Text],
    coursesOffered : [Text],
    registrationNumber : Text,
    registrationDate : Text,
    registeredBody : Text,
    aicteApprovalNumber : Text,
    aicteApprovalYear : Nat,
    aicteApprovalStatus : Text,
    affiliatedUniversity : Text,
    affiliationNumber : Text,
    affiliationType : Text,
    affiliationValidUntil : Nat,
    totalSanctionedIntake : Nat,
    branchIntakes : [BranchIntake]
  ) : async Institution {
    institutionIdCounter += 1;
    let record : Institution = {
      id = institutionIdCounter;
      institutionName;
      institutionType;
      establishedYear;
      address;
      city;
      state;
      pincode;
      phone;
      alternatePhone;
      email;
      website;
      principalName;
      principalPhone;
      principalEmail;
      accreditationStatus;
      naacGrade;
      departments;
      coursesOffered;
      registrationNumber;
      registrationDate;
      registeredBody;
      aicteApprovalNumber;
      aicteApprovalYear;
      aicteApprovalStatus;
      affiliatedUniversity;
      affiliationNumber;
      affiliationType;
      affiliationValidUntil;
      totalSanctionedIntake;
      branchIntakes;
      submittedAt = Time.now();
    };
    institutions.add(record.id, record);
    record;
  };

  public query func listInstitutions() : async [Institution] {
    institutions.values().toArray();
  };

  public query func getInstitution(id : Nat) : async ?Institution {
    institutions.get(id);
  };

  public shared ({ caller }) func deleteInstitution(id : Nat) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized");
    };
    institutions.remove(id);
  };
};
