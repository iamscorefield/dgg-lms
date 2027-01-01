
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "graphql_public": {
          Tables: {
            [_ in never]: never
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "graphql":
{ Args: { "extensions"?: Json,"operationName"?: string,"query"?: string,"variables"?: Json }; Returns: Json
                           }
          }
          Enums: {
            [_ in never]: never
          }
          CompositeTypes: {
            [_ in never]: never
          }
        },"public": {
          Tables: {
"consultation_requests": {
 Row: {"id": number,"created_at": string,"updated_at": string,"full_name": string,"email": string,"phone": string,"call_method": string,"preferred_date": string,"preferred_time": string,"discipline": string | null,"education_level": string | null,"institution": string | null,"interested_skill": string,"existing_skills": string | null,"goals": string | null,"heard_from": string | null,"status": string,"assigned_email": string | null,"staff_notes": string | null,"contacted_at": string | null}
 ComputedFields: never
 Insert: {"id"?: number,"created_at"?: string,"updated_at"?: string,"full_name": string,"email": string,"phone": string,"call_method": string,"preferred_date": string,"preferred_time": string,"discipline"?: string | null,"education_level"?: string | null,"institution"?: string | null,"interested_skill": string,"existing_skills"?: string | null,"goals"?: string | null,"heard_from"?: string | null,"status"?: string,"assigned_email"?: string | null,"staff_notes"?: string | null,"contacted_at"?: string | null}
 Update: {"id"?: number,"created_at"?: string,"updated_at"?: string,"full_name"?: string,"email"?: string,"phone"?: string,"call_method"?: string,"preferred_date"?: string,"preferred_time"?: string,"discipline"?: string | null,"education_level"?: string | null,"institution"?: string | null,"interested_skill"?: string,"existing_skills"?: string | null,"goals"?: string | null,"heard_from"?: string | null,"status"?: string,"assigned_email"?: string | null,"staff_notes"?: string | null,"contacted_at"?: string | null}
 Relationships: []
},"onboarding_followups": {
 Row: {"user_id": string,"created_at": string,"updated_at": string,"status": string,"assigned_email": string | null,"heard_from": string | null,"notes": string | null,"contacted_at": string | null}
 ComputedFields: never
 Insert: {"user_id": string,"created_at"?: string,"updated_at"?: string,"status"?: string,"assigned_email"?: string | null,"heard_from"?: string | null,"notes"?: string | null,"contacted_at"?: string | null}
 Update: {"user_id"?: string,"created_at"?: string,"updated_at"?: string,"status"?: string,"assigned_email"?: string | null,"heard_from"?: string | null,"notes"?: string | null,"contacted_at"?: string | null}
 Relationships: [{ foreignKeyName: "onboarding_followups_user_id_fkey"; columns: ["user_id"]; isOneToOne: true; referencedRelation: "profiles"; referencedColumns: ["id"] }]
},"parent_settings": {
 Row: {"user_id": string,"phone": string | null,"phone_verified_at": string | null,"pin_hash": string | null,"pin_failed_attempts": number,"pin_locked_until": string | null,"weekly_progress_email": boolean,"created_at": string,"updated_at": string}
 ComputedFields: never
 Insert: {"user_id": string,"phone"?: string | null,"phone_verified_at"?: string | null,"pin_hash"?: string | null,"pin_failed_attempts"?: number,"pin_locked_until"?: string | null,"weekly_progress_email"?: boolean,"created_at"?: string,"updated_at"?: string}
 Update: {"user_id"?: string,"phone"?: string | null,"phone_verified_at"?: string | null,"pin_hash"?: string | null,"pin_failed_attempts"?: number,"pin_locked_until"?: string | null,"weekly_progress_email"?: boolean,"created_at"?: string,"updated_at"?: string}
 Relationships: [{ foreignKeyName: "parent_settings_user_id_fkey"; columns: ["user_id"]; isOneToOne: false; referencedRelation: "profiles"; referencedColumns: ["id"] }]
},"teen_profiles": {
 Row: {"user_id": string,"parent_id": string,"first_name": string,"last_name": string,"date_of_birth": string,"gender": string | null,"school": string | null,"state": string,"track": string | null,"interests": string | null,"username": string,"pin_hash": string,"pin_failed_attempts": number,"pin_locked_until": string | null,"avatar": string,"status": string,"created_at": string,"updated_at": string}
 ComputedFields: never
 Insert: {"user_id": string,"parent_id": string,"first_name": string,"last_name": string,"date_of_birth": string,"gender"?: string | null,"school"?: string | null,"state": string,"track"?: string | null,"interests"?: string | null,"username": string,"pin_hash": string,"pin_failed_attempts"?: number,"pin_locked_until"?: string | null,"avatar"?: string,"status"?: string,"created_at"?: string,"updated_at"?: string}
 Update: {"user_id"?: string,"parent_id"?: string,"first_name"?: string,"last_name"?: string,"date_of_birth"?: string,"gender"?: string | null,"school"?: string | null,"state"?: string,"track"?: string | null,"interests"?: string | null,"username"?: string,"pin_hash"?: string,"pin_failed_attempts"?: number,"pin_locked_until"?: string | null,"avatar"?: string,"status"?: string,"created_at"?: string,"updated_at"?: string}
 Relationships: [{ foreignKeyName: "teen_profiles_user_id_fkey"; columns: ["user_id"]; isOneToOne: false; referencedRelation: "profiles"; referencedColumns: ["id"] }, { foreignKeyName: "teen_profiles_parent_id_fkey"; columns: ["parent_id"]; isOneToOne: false; referencedRelation: "profiles"; referencedColumns: ["id"] }]
},"staff_permissions": {
 Row: {"user_id": string,"permission": string,"granted_by": string | null,"granted_at": string}
 ComputedFields: never
 Insert: {"user_id": string,"permission": string,"granted_by"?: string | null,"granted_at"?: string}
 Update: {"user_id"?: string,"permission"?: string,"granted_by"?: string | null,"granted_at"?: string}
 Relationships: []
},"tutor_safeguarding": {
 Row: {"tutor_id": string,"cleared": boolean,"check_type": string | null,"checked_on": string | null,"expires_on": string | null,"notes": string | null,"updated_by": string | null,"updated_at": string}
 ComputedFields: never
 Insert: {"tutor_id": string,"cleared"?: boolean,"check_type"?: string | null,"checked_on"?: string | null,"expires_on"?: string | null,"notes"?: string | null,"updated_by"?: string | null,"updated_at"?: string}
 Update: {"tutor_id"?: string,"cleared"?: boolean,"check_type"?: string | null,"checked_on"?: string | null,"expires_on"?: string | null,"notes"?: string | null,"updated_by"?: string | null,"updated_at"?: string}
 Relationships: []
},"audit_log": {
 Row: {"id": number,"actor_id": string | null,"action": string,"subject_type": string | null,"subject_id": string | null,"details": Json | null,"created_at": string}
 ComputedFields: never
 Insert: {"id"?: never,"actor_id"?: string | null,"action": string,"subject_type"?: string | null,"subject_id"?: string | null,"details"?: Json | null,"created_at"?: string}
 Update: {"id"?: never,"actor_id"?: string | null,"action"?: string,"subject_type"?: string | null,"subject_id"?: string | null,"details"?: Json | null,"created_at"?: string}
 Relationships: []
},"alerts": {
 Row: {"id": string,"user_id": string,"actor_id": string | null,"kind": string,"title": string,"body": string,"link": string,"created_at": string,"read_at": string | null,"pushed_at": string | null}
 ComputedFields: never
 Insert: {"id"?: string,"user_id": string,"actor_id"?: string | null,"kind": string,"title": string,"body"?: string,"link": string,"created_at"?: string,"read_at"?: string | null,"pushed_at"?: string | null}
 Update: {"id"?: string,"user_id"?: string,"actor_id"?: string | null,"kind"?: string,"title"?: string,"body"?: string,"link"?: string,"created_at"?: string,"read_at"?: string | null,"pushed_at"?: string | null}
 Relationships: []
},"push_subscriptions": {
 Row: {"endpoint": string,"user_id": string,"p256dh": string,"auth": string,"created_at": string,"updated_at": string}
 ComputedFields: never
 Insert: {"endpoint": string,"user_id": string,"p256dh": string,"auth": string,"created_at"?: string,"updated_at"?: string}
 Update: {"endpoint"?: string,"user_id"?: string,"p256dh"?: string,"auth"?: string,"created_at"?: string,"updated_at"?: string}
 Relationships: []
},"push_tokens": {
 Row: {"token": string,"user_id": string,"platform": string,"created_at": string,"updated_at": string}
 ComputedFields: never
 Insert: {"token": string,"user_id": string,"platform": string,"created_at"?: string,"updated_at"?: string}
 Update: {"token"?: string,"user_id"?: string,"platform"?: string,"created_at"?: string,"updated_at"?: string}
 Relationships: []
},"mail_threads": {
 Row: {"id": number,"student_id": string,"created_by": string | null,"campaign_id": string | null,"kind": string,"subject": string,"student_unread": boolean,"admin_unread": boolean,"last_message_at": string,"created_at": string}
 ComputedFields: never
 Insert: {"id"?: never,"student_id": string,"created_by"?: string | null,"campaign_id"?: string | null,"kind"?: string,"subject": string,"student_unread"?: boolean,"admin_unread"?: boolean,"last_message_at"?: string,"created_at"?: string}
 Update: {"id"?: never,"student_id"?: string,"created_by"?: string | null,"campaign_id"?: string | null,"kind"?: string,"subject"?: string,"student_unread"?: boolean,"admin_unread"?: boolean,"last_message_at"?: string,"created_at"?: string}
 Relationships: []
},"mail_messages": {
 Row: {"id": number,"thread_id": number,"sender_id": string | null,"from_admin": boolean,"body": string,"created_at": string}
 ComputedFields: never
 Insert: {"id"?: never,"thread_id": number,"sender_id"?: string | null,"from_admin": boolean,"body": string,"created_at"?: string}
 Update: {"id"?: never,"thread_id"?: number,"sender_id"?: string | null,"from_admin"?: boolean,"body"?: string,"created_at"?: string}
 Relationships: []
},"teen_class_messages": {
 Row: {"id": number,"course_id": number,"sender_id": string | null,"sender_name": string,"sender_role": string,"body": string,"hidden_at": string | null,"hidden_by": string | null,"created_at": string}
 ComputedFields: never
 Insert: {"id"?: never,"course_id": number,"sender_id"?: string | null,"sender_name"?: string,"sender_role"?: string,"body": string,"hidden_at"?: string | null,"hidden_by"?: string | null,"created_at"?: string}
 Update: {"id"?: never,"course_id"?: number,"sender_id"?: string | null,"sender_name"?: string,"sender_role"?: string,"body"?: string,"hidden_at"?: string | null,"hidden_by"?: string | null,"created_at"?: string}
 Relationships: []
},"teen_consents": {
 Row: {"id": number,"teen_id": string,"parent_id": string,"consent_type": string,"granted": boolean,"policy_version": string,"created_at": string}
 ComputedFields: never
 Insert: {"id"?: number,"teen_id": string,"parent_id": string,"consent_type": string,"granted": boolean,"policy_version": string,"created_at"?: string}
 Update: {"id"?: number,"teen_id"?: string,"parent_id"?: string,"consent_type"?: string,"granted"?: boolean,"policy_version"?: string,"created_at"?: string}
 Relationships: [{ foreignKeyName: "teen_consents_teen_id_fkey"; columns: ["teen_id"]; isOneToOne: false; referencedRelation: "teen_profiles"; referencedColumns: ["user_id"] }, { foreignKeyName: "teen_consents_parent_id_fkey"; columns: ["parent_id"]; isOneToOne: false; referencedRelation: "profiles"; referencedColumns: ["id"] }]
},"data_requests": {
 Row: {"id": number,"requested_by": string,"subject_id": string | null,"request_type": string,"status": string,"notes": string | null,"processed_by": string | null,"processed_at": string | null,"created_at": string}
 ComputedFields: never
 Insert: {"id"?: number,"requested_by": string,"subject_id"?: string | null,"request_type": string,"status"?: string,"notes"?: string | null,"processed_by"?: string | null,"processed_at"?: string | null,"created_at"?: string}
 Update: {"id"?: number,"requested_by"?: string,"subject_id"?: string | null,"request_type"?: string,"status"?: string,"notes"?: string | null,"processed_by"?: string | null,"processed_at"?: string | null,"created_at"?: string}
 Relationships: [{ foreignKeyName: "data_requests_requested_by_fkey"; columns: ["requested_by"]; isOneToOne: false; referencedRelation: "profiles"; referencedColumns: ["id"] }]
},"safeguarding_concerns": {
 Row: {"id": number,"reporter_id": string | null,"reporter_role": string | null,"teen_id": string | null,"description": string,"status": string,"notes": string | null,"actions_taken": string | null,"created_at": string,"updated_at": string}
 ComputedFields: never
 Insert: {"id"?: number,"reporter_id"?: string | null,"reporter_role"?: string | null,"teen_id"?: string | null,"description": string,"status"?: string,"notes"?: string | null,"actions_taken"?: string | null,"created_at"?: string,"updated_at"?: string}
 Update: {"id"?: number,"reporter_id"?: string | null,"reporter_role"?: string | null,"teen_id"?: string | null,"description"?: string,"status"?: string,"notes"?: string | null,"actions_taken"?: string | null,"created_at"?: string,"updated_at"?: string}
 Relationships: []
},"policy_acceptances": {
 Row: {"id": number,"user_id": string,"policy": string,"version": string,"accepted_at": string,"source": string}
 ComputedFields: never
 Insert: {"id"?: never,"user_id": string,"policy": string,"version": string,"accepted_at"?: string,"source"?: string}
 Update: {"id"?: never,"user_id"?: string,"policy"?: string,"version"?: string,"accepted_at"?: string,"source"?: string}
 Relationships: [{ foreignKeyName: "policy_acceptances_user_id_fkey"; columns: ["user_id"]; isOneToOne: false; referencedRelation: "profiles"; referencedColumns: ["id"] }]
},
            "admin_ledgers": {
                  Row: {
                    "attendance_rate": number | null,"average_score": number,"ceo_comment": string | null,"certificate_type": string | null,"completion_date": string,"course_id": number | null,"course_scope": string,"created_at": string,"discipline_comment": string | null,"full_name": string,"host_comment": string | null,"id": string,"teamwork_comment": string | null,"track_name": string,"user_id": string | null,"verification_status": string,"weekly_breakdown": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "attendance_rate"?: number | null,"average_score"?: number,"ceo_comment"?: string | null,"certificate_type"?: string | null,"completion_date": string,"course_id"?: number | null,"course_scope": string,"created_at"?: string,"discipline_comment"?: string | null,"full_name": string,"host_comment"?: string | null,"id": string,"teamwork_comment"?: string | null,"track_name": string,"user_id"?: string | null,"verification_status"?: string,"weekly_breakdown"?: string | null
                  }
                  Update: {
                    "attendance_rate"?: number | null,"average_score"?: number,"ceo_comment"?: string | null,"certificate_type"?: string | null,"completion_date"?: string,"course_id"?: number | null,"course_scope"?: string,"created_at"?: string,"discipline_comment"?: string | null,"full_name"?: string,"host_comment"?: string | null,"id"?: string,"teamwork_comment"?: string | null,"track_name"?: string,"user_id"?: string | null,"verification_status"?: string,"weekly_breakdown"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "admin_ledgers_course_id_fkey"
      columns: ["course_id"]
isOneToOne: false
      referencedRelation: "courses"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "admin_ledgers_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profile_cards"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "admin_ledgers_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"assessment_banks": {
                  Row: {
                    "correct_option_index": number | null,"course_id": string,"explanation": string | null,"id": number,"lesson_number": number,"module_id": string,"options_array": Json | null,"question_index": number,"question_text": string,"question_type": string
                  }
                  ComputedFields: never
                  Insert: {
                    "correct_option_index"?: number | null,"course_id": string,"explanation"?: string | null,"id"?: number,"lesson_number": number,"module_id": string,"options_array"?: Json | null,"question_index": number,"question_text": string,"question_type": string
                  }
                  Update: {
                    "correct_option_index"?: number | null,"course_id"?: string,"explanation"?: string | null,"id"?: number,"lesson_number"?: number,"module_id"?: string,"options_array"?: Json | null,"question_index"?: number,"question_text"?: string,"question_type"?: string
                  }
                  Relationships: [
                    
                  ]
                },"assessment_submissions": {
                  Row: {
                    "course_id": string,"created_at": string,"earned_score": number,"id": string,"is_passing": boolean | null,"lesson_number": number,"student_answers": NonNullable<Json>,"user_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "course_id": string,"created_at"?: string,"earned_score": number,"id"?: string,"is_passing"?: boolean | null,"lesson_number": number,"student_answers": NonNullable<Json>,"user_id"?: string | null
                  }
                  Update: {
                    "course_id"?: string,"created_at"?: string,"earned_score"?: number,"id"?: string,"is_passing"?: boolean | null,"lesson_number"?: number,"student_answers"?: NonNullable<Json>,"user_id"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "assessment_submissions_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profile_cards"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "assessment_submissions_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"batch_enrollments": {
                  Row: {
                    "batch_id": number,"enrolled_at": string | null,"id": number,"student_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "batch_id": number,"enrolled_at"?: string | null,"id"?: number,"student_id": string
                  }
                  Update: {
                    "batch_id"?: number,"enrolled_at"?: string | null,"id"?: number,"student_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "batch_enrollments_batch_id_fkey"
      columns: ["batch_id"]
isOneToOne: false
      referencedRelation: "batches"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "batch_enrollments_student_id_fkey"
      columns: ["student_id"]
isOneToOne: false
      referencedRelation: "profile_cards"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "batch_enrollments_student_id_fkey"
      columns: ["student_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"batches": {
                  Row: {
                    "course_id": number,"created_at": string | null,"current_students": number | null,"end_date": string | null,"id": number,"live_link": string | null,"max_students": number | null,"start_date": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "course_id": number,"created_at"?: string | null,"current_students"?: number | null,"end_date"?: string | null,"id"?: number,"live_link"?: string | null,"max_students"?: number | null,"start_date"?: string | null
                  }
                  Update: {
                    "course_id"?: number,"created_at"?: string | null,"current_students"?: number | null,"end_date"?: string | null,"id"?: number,"live_link"?: string | null,"max_students"?: number | null,"start_date"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "batches_course_id_fkey"
      columns: ["course_id"]
isOneToOne: false
      referencedRelation: "courses"
      referencedColumns: ["id"]
    }
                  ]
                },"certifications": {
                  Row: {
                    "average_assessment_score": number,"capstone_project_name": string,"capstone_project_url": string | null,"completion_date": string,"id": string,"start_date": string,"track_name": string,"user_id": string | null,"verification_status": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "average_assessment_score": number,"capstone_project_name": string,"capstone_project_url"?: string | null,"completion_date": string,"id": string,"start_date": string,"track_name": string,"user_id"?: string | null,"verification_status"?: string | null
                  }
                  Update: {
                    "average_assessment_score"?: number,"capstone_project_name"?: string,"capstone_project_url"?: string | null,"completion_date"?: string,"id"?: string,"start_date"?: string,"track_name"?: string,"user_id"?: string | null,"verification_status"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "certifications_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profile_cards"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "certifications_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"chat_messages": {
                  Row: {
                    "created_at": string,"id": string,"is_read": boolean | null,"message_text": string,"room_id": string | null,"sender_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"id"?: string,"is_read"?: boolean | null,"message_text": string,"room_id"?: string | null,"sender_id"?: string | null
                  }
                  Update: {
                    "created_at"?: string,"id"?: string,"is_read"?: boolean | null,"message_text"?: string,"room_id"?: string | null,"sender_id"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "chat_messages_room_id_fkey"
      columns: ["room_id"]
isOneToOne: false
      referencedRelation: "chat_rooms"
      referencedColumns: ["id"]
    }
                  ]
                },"chat_rooms": {
                  Row: {
                    "course_id": string,"created_at": string,"id": string,"student_id": string | null,"tutor_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "course_id": string,"created_at"?: string,"id"?: string,"student_id"?: string | null,"tutor_id"?: string | null
                  }
                  Update: {
                    "course_id"?: string,"created_at"?: string,"id"?: string,"student_id"?: string | null,"tutor_id"?: string | null
                  }
                  Relationships: [
                    
                  ]
                },"community_comments": {
                  Row: {
                    "author_id": string,"body": string,"created_at": string,"id": number,"tagged_student_id": string | null,"topic_id": number,"tutor_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "author_id": string,"body": string,"created_at"?: string,"id"?: never,"tagged_student_id"?: string | null,"topic_id": number,"tutor_id"?: string | null
                  }
                  Update: {
                    "author_id"?: string,"body"?: string,"created_at"?: string,"id"?: never,"tagged_student_id"?: string | null,"topic_id"?: number,"tutor_id"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "community_comments_topic_id_fkey"
      columns: ["topic_id"]
isOneToOne: false
      referencedRelation: "community_topics"
      referencedColumns: ["id"]
    }
                  ]
                },"community_topics": {
                  Row: {
                    "created_at": string,"created_by": string,"description": string | null,"id": number,"is_pinned": boolean,"title": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"created_by": string,"description"?: string | null,"id"?: never,"is_pinned"?: boolean,"title": string
                  }
                  Update: {
                    "created_at"?: string,"created_by"?: string,"description"?: string | null,"id"?: never,"is_pinned"?: boolean,"title"?: string
                  }
                  Relationships: [
                    
                  ]
                },"contact_messages": {
                  Row: {
                    "created_at": string | null,"email": string | null,"id": string,"message": string | null,"name": string | null,"subject": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string | null,"email"?: string | null,"id"?: string,"message"?: string | null,"name"?: string | null,"subject"?: string | null
                  }
                  Update: {
                    "created_at"?: string | null,"email"?: string | null,"id"?: string,"message"?: string | null,"name"?: string | null,"subject"?: string | null
                  }
                  Relationships: [
                    
                  ]
                },"course_modules": {
                  Row: {
                    "course_id": number,"id": string,"sort_order": number,"summary": string | null,"title": string
                  }
                  ComputedFields: never
                  Insert: {
                    "course_id": number,"id"?: string,"sort_order"?: number,"summary"?: string | null,"title": string
                  }
                  Update: {
                    "course_id"?: number,"id"?: string,"sort_order"?: number,"summary"?: string | null,"title"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "course_modules_course_id_fkey"
      columns: ["course_id"]
isOneToOne: false
      referencedRelation: "courses"
      referencedColumns: ["id"]
    }
                  ]
                },"course_outcomes": {
                  Row: {
                    "course_id": number,"id": string,"sort_order": number,"text": string
                  }
                  ComputedFields: never
                  Insert: {
                    "course_id": number,"id"?: string,"sort_order"?: number,"text": string
                  }
                  Update: {
                    "course_id"?: number,"id"?: string,"sort_order"?: number,"text"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "course_outcomes_course_id_fkey"
      columns: ["course_id"]
isOneToOne: false
      referencedRelation: "courses"
      referencedColumns: ["id"]
    }
                  ]
                },"course_resources": {
                  Row: {
                    "course_id": number,"created_at": string | null,"id": string,"module_id": string | null,"title": string,"type": string,"url": string
                  }
                  ComputedFields: never
                  Insert: {
                    "course_id": number,"created_at"?: string | null,"id"?: string,"module_id"?: string | null,"title": string,"type": string,"url": string
                  }
                  Update: {
                    "course_id"?: number,"created_at"?: string | null,"id"?: string,"module_id"?: string | null,"title"?: string,"type"?: string,"url"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "course_resources_course_id_fkey"
      columns: ["course_id"]
isOneToOne: false
      referencedRelation: "courses"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "course_resources_module_id_fkey"
      columns: ["module_id"]
isOneToOne: false
      referencedRelation: "course_modules"
      referencedColumns: ["id"]
    }
                  ]
                },"courses": {
                  Row: {
                    "advance_price": number | null,"basic_price": number | null,"category": string | null,"course_type": string | null,"created_at": string | null,"department": string | null,"description": string | null,"duration": string | null,"duration_weeks": number | null,"full_description": string | null,"id": number,"is_featured": boolean | null,"is_free": boolean | null,"is_prep": boolean | null,"level": string | null,"price": number | null,"prices": Json | null,"short_description": string | null,"slug": string | null,"standard_price": number | null,"status": string | null,"thumbnail_url": string | null,"title": string,"what_you_learn": Json | null
                  }
                  ComputedFields: never
                  Insert: {
                    "advance_price"?: number | null,"basic_price"?: number | null,"category"?: string | null,"course_type"?: string | null,"created_at"?: string | null,"department"?: string | null,"description"?: string | null,"duration"?: string | null,"duration_weeks"?: number | null,"full_description"?: string | null,"id"?: number,"is_featured"?: boolean | null,"is_free"?: boolean | null,"is_prep"?: boolean | null,"level"?: string | null,"price"?: number | null,"prices"?: Json | null,"short_description"?: string | null,"slug"?: string | null,"standard_price"?: number | null,"status"?: string | null,"thumbnail_url"?: string | null,"title": string,"what_you_learn"?: Json | null
                  }
                  Update: {
                    "advance_price"?: number | null,"basic_price"?: number | null,"category"?: string | null,"course_type"?: string | null,"created_at"?: string | null,"department"?: string | null,"description"?: string | null,"duration"?: string | null,"duration_weeks"?: number | null,"full_description"?: string | null,"id"?: number,"is_featured"?: boolean | null,"is_free"?: boolean | null,"is_prep"?: boolean | null,"level"?: string | null,"price"?: number | null,"prices"?: Json | null,"short_description"?: string | null,"slug"?: string | null,"standard_price"?: number | null,"status"?: string | null,"thumbnail_url"?: string | null,"title"?: string,"what_you_learn"?: Json | null
                  }
                  Relationships: [
                    
                  ]
                },"enrollments": {
                  Row: {
                    "access_tier": string | null,"course_id": number,"enrolled_at": string | null,"id": number,"payment_reference": string | null,"payment_status": string | null,"student_id": string,"unlocked_modules": number | null
                  }
                  ComputedFields: never
                  Insert: {
                    "access_tier"?: string | null,"course_id": number,"enrolled_at"?: string | null,"id"?: number,"payment_reference"?: string | null,"payment_status"?: string | null,"student_id": string,"unlocked_modules"?: number | null
                  }
                  Update: {
                    "access_tier"?: string | null,"course_id"?: number,"enrolled_at"?: string | null,"id"?: number,"payment_reference"?: string | null,"payment_status"?: string | null,"student_id"?: string,"unlocked_modules"?: number | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "enrollments_course_id_fkey"
      columns: ["course_id"]
isOneToOne: false
      referencedRelation: "courses"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "enrollments_student_id_fkey"
      columns: ["student_id"]
isOneToOne: false
      referencedRelation: "profile_cards"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "enrollments_student_id_fkey"
      columns: ["student_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"group_study_participants": {
                  Row: {
                    "joined_at": string,"session_id": string,"student_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "joined_at"?: string,"session_id": string,"student_id": string
                  }
                  Update: {
                    "joined_at"?: string,"session_id"?: string,"student_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "group_study_participants_session_id_fkey"
      columns: ["session_id"]
isOneToOne: false
      referencedRelation: "group_study_sessions"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "group_study_participants_student_id_fkey"
      columns: ["student_id"]
isOneToOne: false
      referencedRelation: "profile_cards"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "group_study_participants_student_id_fkey"
      columns: ["student_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"group_study_sessions": {
                  Row: {
                    "course_id": number | null,"created_at": string,"created_by": string,"decided_at": string | null,"duration_hours": number,"id": string,"notes": string | null,"scheduled_date": string,"start_time": string,"status": string,"title": string,"tutor_id": string,"tutor_note": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "course_id"?: number | null,"created_at"?: string,"created_by": string,"decided_at"?: string | null,"duration_hours"?: number,"id"?: string,"notes"?: string | null,"scheduled_date": string,"start_time": string,"status"?: string,"title": string,"tutor_id": string,"tutor_note"?: string | null
                  }
                  Update: {
                    "course_id"?: number | null,"created_at"?: string,"created_by"?: string,"decided_at"?: string | null,"duration_hours"?: number,"id"?: string,"notes"?: string | null,"scheduled_date"?: string,"start_time"?: string,"status"?: string,"title"?: string,"tutor_id"?: string,"tutor_note"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "group_study_sessions_course_id_fkey"
      columns: ["course_id"]
isOneToOne: false
      referencedRelation: "courses"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "group_study_sessions_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "profile_cards"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "group_study_sessions_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "group_study_sessions_tutor_id_fkey"
      columns: ["tutor_id"]
isOneToOne: false
      referencedRelation: "profile_cards"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "group_study_sessions_tutor_id_fkey"
      columns: ["tutor_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"lesson_slides": {
                  Row: {
                    "course_id": string,"id": number,"lesson_number": number,"module_id": string,"practical_exercise": string | null,"slide_content": NonNullable<Json>,"slide_index": number,"slide_title": string
                  }
                  ComputedFields: never
                  Insert: {
                    "course_id": string,"id"?: number,"lesson_number": number,"module_id": string,"practical_exercise"?: string | null,"slide_content": NonNullable<Json>,"slide_index": number,"slide_title": string
                  }
                  Update: {
                    "course_id"?: string,"id"?: number,"lesson_number"?: number,"module_id"?: string,"practical_exercise"?: string | null,"slide_content"?: NonNullable<Json>,"slide_index"?: number,"slide_title"?: string
                  }
                  Relationships: [
                    
                  ]
                },"assessment_bookings": {
                  Row: {
                    "created_at": string,"phone": string,"slot_start": string,"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"phone": string,"slot_start": string,"updated_at"?: string,"user_id": string
                  }
                  Update: {
                    "created_at"?: string,"phone"?: string,"slot_start"?: string,"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"lesson_video_views": {
                  Row: {
                    "course_id": string,"lesson_number": number,"module_id": string,"user_id": string,"watched_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "course_id": string,"lesson_number": number,"module_id": string,"user_id"?: string,"watched_at"?: string
                  }
                  Update: {
                    "course_id"?: string,"lesson_number"?: number,"module_id"?: string,"user_id"?: string,"watched_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"mentorship_requests": {
                  Row: {
                    "created_at": string,"id": string,"learning_goal": string,"preferred_schedule": string | null,"status": string,"student_email": string,"student_name": string,"student_phone": string | null,"track_slug": string | null,"tutor_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"id"?: string,"learning_goal": string,"preferred_schedule"?: string | null,"status"?: string,"student_email": string,"student_name": string,"student_phone"?: string | null,"track_slug"?: string | null,"tutor_id"?: string | null
                  }
                  Update: {
                    "created_at"?: string,"id"?: string,"learning_goal"?: string,"preferred_schedule"?: string | null,"status"?: string,"student_email"?: string,"student_name"?: string,"student_phone"?: string | null,"track_slug"?: string | null,"tutor_id"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "mentorship_requests_tutor_id_fkey"
      columns: ["tutor_id"]
isOneToOne: false
      referencedRelation: "profile_cards"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "mentorship_requests_tutor_id_fkey"
      columns: ["tutor_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"module_assessments": {
                  Row: {
                    "assessment_type": string,"created_at": string,"full_description": string | null,"id": string,"module_id": string,"pdf_url": string | null,"sort_order": number,"title": string,"total_points": number | null,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "assessment_type"?: string,"created_at"?: string,"full_description"?: string | null,"id"?: string,"module_id": string,"pdf_url"?: string | null,"sort_order"?: number,"title": string,"total_points"?: number | null,"updated_at"?: string
                  }
                  Update: {
                    "assessment_type"?: string,"created_at"?: string,"full_description"?: string | null,"id"?: string,"module_id"?: string,"pdf_url"?: string | null,"sort_order"?: number,"title"?: string,"total_points"?: number | null,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "module_assessments_module_id_fkey"
      columns: ["module_id"]
isOneToOne: false
      referencedRelation: "course_modules"
      referencedColumns: ["id"]
    }
                  ]
                },"module_lessons": {
                  Row: {
                    "created_at": string,"full_description": string | null,"id": string,"module_id": string,"pdf_url": string | null,"sort_order": number,"title": string,"updated_at": string,"video_url": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"full_description"?: string | null,"id"?: string,"module_id": string,"pdf_url"?: string | null,"sort_order"?: number,"title": string,"updated_at"?: string,"video_url"?: string | null
                  }
                  Update: {
                    "created_at"?: string,"full_description"?: string | null,"id"?: string,"module_id"?: string,"pdf_url"?: string | null,"sort_order"?: number,"title"?: string,"updated_at"?: string,"video_url"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "module_lessons_module_id_fkey"
      columns: ["module_id"]
isOneToOne: false
      referencedRelation: "course_modules"
      referencedColumns: ["id"]
    }
                  ]
                },"one_on_one_assignments": {
                  Row: {
                    "assigned_at": string | null,"enrollment_id": number,"id": number,"notes": string | null,"tutor_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "assigned_at"?: string | null,"enrollment_id": number,"id"?: number,"notes"?: string | null,"tutor_id": string
                  }
                  Update: {
                    "assigned_at"?: string | null,"enrollment_id"?: number,"id"?: number,"notes"?: string | null,"tutor_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "one_on_one_assignments_enrollment_id_fkey"
      columns: ["enrollment_id"]
isOneToOne: true
      referencedRelation: "enrollments"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "one_on_one_assignments_tutor_id_fkey"
      columns: ["tutor_id"]
isOneToOne: false
      referencedRelation: "profile_cards"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "one_on_one_assignments_tutor_id_fkey"
      columns: ["tutor_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"one_on_one_sessions": {
                  Row: {
                    "agenda_notes": string | null,"assignment_id": number,"created_at": string,"id": number,"meeting_link": string | null,"scheduled_at": string,"status": string,"student_id": string,"tutor_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "agenda_notes"?: string | null,"assignment_id": number,"created_at"?: string,"id"?: never,"meeting_link"?: string | null,"scheduled_at": string,"status"?: string,"student_id": string,"tutor_id": string
                  }
                  Update: {
                    "agenda_notes"?: string | null,"assignment_id"?: number,"created_at"?: string,"id"?: never,"meeting_link"?: string | null,"scheduled_at"?: string,"status"?: string,"student_id"?: string,"tutor_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "one_on_one_sessions_assignment_id_fkey"
      columns: ["assignment_id"]
isOneToOne: false
      referencedRelation: "one_on_one_assignments"
      referencedColumns: ["id"]
    }
                  ]
                },"peer_assessment_sessions": {
                  Row: {
                    "created_at": string,"created_by_tutor_id": string,"id": number,"meeting_link": string | null,"peer_rubric": string | null,"prep_prompt": string,"session_at": string | null,"title": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"created_by_tutor_id": string,"id"?: never,"meeting_link"?: string | null,"peer_rubric"?: string | null,"prep_prompt": string,"session_at"?: string | null,"title": string
                  }
                  Update: {
                    "created_at"?: string,"created_by_tutor_id"?: string,"id"?: never,"meeting_link"?: string | null,"peer_rubric"?: string | null,"prep_prompt"?: string,"session_at"?: string | null,"title"?: string
                  }
                  Relationships: [
                    
                  ]
                },"peer_assessment_submissions": {
                  Row: {
                    "created_at": string,"id": number,"peer_feedback": string | null,"prep_summary": string,"session_id": number,"student_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"id"?: never,"peer_feedback"?: string | null,"prep_summary": string,"session_id": number,"student_id": string
                  }
                  Update: {
                    "created_at"?: string,"id"?: never,"peer_feedback"?: string | null,"prep_summary"?: string,"session_id"?: number,"student_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "peer_assessment_submissions_session_id_fkey"
      columns: ["session_id"]
isOneToOne: false
      referencedRelation: "peer_assessment_sessions"
      referencedColumns: ["id"]
    }
                  ]
                },"profiles": {
                  Row: {
                    "avatar_url": string | null,"bio": string | null,"business_paid": boolean | null,"created_at": string | null,"department": string | null,"discipline": string | null,"education_level": string | null,"email": string | null,"expertise": string | null,"faculty_badge_id": string | null,"full_name": string | null,"highlights": (string)[] | null,"id": string,"institution_name": string | null,"is_2fa_enabled": boolean,"is_approved_faculty": boolean | null,"last_login_at": string | null,"linkedin_url": string | null,"location": string | null,"membership_status": Database["public"]['Enums']["membership_status_enum"] | null,"modules_taught": (string)[] | null,"paid_enrollment_count": number | null,"phone": string | null,"prep_paid": boolean | null,"qualifications": string | null,"role": string | null,"role_title": string | null,"school_institution": string | null,"status": Database["public"]['Enums']["user_status_enum"] | null,"status_reason": string | null,"terms_accepted_at": string | null,"totp_secret": string | null,"track_slug": string | null,"tracking_id": string | null,"twitter_url": string | null,"two_fa_enabled_at": string | null,"website": string | null,"whatsapp_number": string | null,"years_experience": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "avatar_url"?: string | null,"bio"?: string | null,"business_paid"?: boolean | null,"created_at"?: string | null,"department"?: string | null,"discipline"?: string | null,"education_level"?: string | null,"email"?: string | null,"expertise"?: string | null,"faculty_badge_id"?: string | null,"full_name"?: string | null,"highlights"?: (string)[] | null,"id": string,"institution_name"?: string | null,"is_2fa_enabled"?: boolean,"is_approved_faculty"?: boolean | null,"last_login_at"?: string | null,"linkedin_url"?: string | null,"location"?: string | null,"membership_status"?: Database["public"]['Enums']["membership_status_enum"] | null,"modules_taught"?: (string)[] | null,"paid_enrollment_count"?: number | null,"phone"?: string | null,"prep_paid"?: boolean | null,"qualifications"?: string | null,"role"?: string | null,"role_title"?: string | null,"school_institution"?: string | null,"status"?: Database["public"]['Enums']["user_status_enum"] | null,"status_reason"?: string | null,"terms_accepted_at"?: string | null,"totp_secret"?: string | null,"track_slug"?: string | null,"tracking_id"?: string | null,"twitter_url"?: string | null,"two_fa_enabled_at"?: string | null,"website"?: string | null,"whatsapp_number"?: string | null,"years_experience"?: string | null
                  }
                  Update: {
                    "avatar_url"?: string | null,"bio"?: string | null,"business_paid"?: boolean | null,"created_at"?: string | null,"department"?: string | null,"discipline"?: string | null,"education_level"?: string | null,"email"?: string | null,"expertise"?: string | null,"faculty_badge_id"?: string | null,"full_name"?: string | null,"highlights"?: (string)[] | null,"id"?: string,"institution_name"?: string | null,"is_2fa_enabled"?: boolean,"is_approved_faculty"?: boolean | null,"last_login_at"?: string | null,"linkedin_url"?: string | null,"location"?: string | null,"membership_status"?: Database["public"]['Enums']["membership_status_enum"] | null,"modules_taught"?: (string)[] | null,"paid_enrollment_count"?: number | null,"phone"?: string | null,"prep_paid"?: boolean | null,"qualifications"?: string | null,"role"?: string | null,"role_title"?: string | null,"school_institution"?: string | null,"status"?: Database["public"]['Enums']["user_status_enum"] | null,"status_reason"?: string | null,"terms_accepted_at"?: string | null,"totp_secret"?: string | null,"track_slug"?: string | null,"tracking_id"?: string | null,"twitter_url"?: string | null,"two_fa_enabled_at"?: string | null,"website"?: string | null,"whatsapp_number"?: string | null,"years_experience"?: string | null
                  }
                  Relationships: [
                    
                  ]
                },"quiz_attempts": {
                  Row: {
                    "answers": NonNullable<Json>,"correct": number,"course_id": string,"created_at": string,"id": number,"lesson_number": number,"module_id": string,"passed": boolean,"score": number,"total_objective": number,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "answers"?: NonNullable<Json>,"correct": number,"course_id": string,"created_at"?: string,"id"?: never,"lesson_number": number,"module_id": string,"passed": boolean,"score": number,"total_objective": number,"user_id"?: string
                  }
                  Update: {
                    "answers"?: NonNullable<Json>,"correct"?: number,"course_id"?: string,"created_at"?: string,"id"?: never,"lesson_number"?: number,"module_id"?: string,"passed"?: boolean,"score"?: number,"total_objective"?: number,"user_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"structural_engagement_counters": {
                  Row: {
                    "assessment_open_hits": number | null,"course_id": string,"id": string,"lesson_open_hits": number | null,"module_id": number,"updated_at": string | null,"user_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "assessment_open_hits"?: number | null,"course_id": string,"id"?: string,"lesson_open_hits"?: number | null,"module_id": number,"updated_at"?: string | null,"user_id"?: string | null
                  }
                  Update: {
                    "assessment_open_hits"?: number | null,"course_id"?: string,"id"?: string,"lesson_open_hits"?: number | null,"module_id"?: number,"updated_at"?: string | null,"user_id"?: string | null
                  }
                  Relationships: [
                    
                  ]
                },"student_analytics_logs": {
                  Row: {
                    "course_id": string,"id": string,"last_login_at": string | null,"total_hours_spent": number | null,"user_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "course_id": string,"id"?: string,"last_login_at"?: string | null,"total_hours_spent"?: number | null,"user_id"?: string | null
                  }
                  Update: {
                    "course_id"?: string,"id"?: string,"last_login_at"?: string | null,"total_hours_spent"?: number | null,"user_id"?: string | null
                  }
                  Relationships: [
                    
                  ]
                },"student_learning_schedules": {
                  Row: {
                    "course_title": string,"created_at": string,"duration_hours": number,"email_reminder_enabled": boolean,"id": string,"is_completed": boolean,"lesson_number": number,"module_number": number,"scheduled_date": string,"start_time": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "course_title": string,"created_at"?: string,"duration_hours"?: number,"email_reminder_enabled"?: boolean,"id"?: string,"is_completed"?: boolean,"lesson_number": number,"module_number": number,"scheduled_date": string,"start_time": string,"user_id": string
                  }
                  Update: {
                    "course_title"?: string,"created_at"?: string,"duration_hours"?: number,"email_reminder_enabled"?: boolean,"id"?: string,"is_completed"?: boolean,"lesson_number"?: number,"module_number"?: number,"scheduled_date"?: string,"start_time"?: string,"user_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"tutor_applications": {
                  Row: {
                    "applied_at": string | null,"experience": string | null,"id": number,"motivation": string | null,"qualifications": string | null,"resume_url": string | null,"status": string | null,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "applied_at"?: string | null,"experience"?: string | null,"id"?: number,"motivation"?: string | null,"qualifications"?: string | null,"resume_url"?: string | null,"status"?: string | null,"user_id": string
                  }
                  Update: {
                    "applied_at"?: string | null,"experience"?: string | null,"id"?: number,"motivation"?: string | null,"qualifications"?: string | null,"resume_url"?: string | null,"status"?: string | null,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "tutor_applications_user_id_fkey"
      columns: ["user_id"]
isOneToOne: true
      referencedRelation: "profile_cards"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "tutor_applications_user_id_fkey"
      columns: ["user_id"]
isOneToOne: true
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"tutor_resource_items": {
                  Row: {
                    "content": string | null,"created_at": string,"file_url": string | null,"id": string,"item_type": string,"module_id": string,"sort_order": number | null,"title": string
                  }
                  ComputedFields: never
                  Insert: {
                    "content"?: string | null,"created_at"?: string,"file_url"?: string | null,"id"?: string,"item_type": string,"module_id": string,"sort_order"?: number | null,"title": string
                  }
                  Update: {
                    "content"?: string | null,"created_at"?: string,"file_url"?: string | null,"id"?: string,"item_type"?: string,"module_id"?: string,"sort_order"?: number | null,"title"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "tutor_resource_items_module_id_fkey"
      columns: ["module_id"]
isOneToOne: false
      referencedRelation: "tutor_resource_modules"
      referencedColumns: ["id"]
    }
                  ]
                },"tutor_resource_modules": {
                  Row: {
                    "created_at": string,"id": string,"resource_id": string,"sort_order": number | null,"summary": string | null,"title": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"id"?: string,"resource_id": string,"sort_order"?: number | null,"summary"?: string | null,"title": string
                  }
                  Update: {
                    "created_at"?: string,"id"?: string,"resource_id"?: string,"sort_order"?: number | null,"summary"?: string | null,"title"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "tutor_resource_modules_resource_id_fkey"
      columns: ["resource_id"]
isOneToOne: false
      referencedRelation: "tutor_resources"
      referencedColumns: ["id"]
    }
                  ]
                },"tutor_resources": {
                  Row: {
                    "content": string | null,"created_at": string,"id": string,"pdf_url": string | null,"title": string,"tutor_id": string,"updated_at": string,"video_url": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "content"?: string | null,"created_at"?: string,"id"?: string,"pdf_url"?: string | null,"title": string,"tutor_id": string,"updated_at"?: string,"video_url"?: string | null
                  }
                  Update: {
                    "content"?: string | null,"created_at"?: string,"id"?: string,"pdf_url"?: string | null,"title"?: string,"tutor_id"?: string,"updated_at"?: string,"video_url"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "tutor_resources_tutor_id_fkey"
      columns: ["tutor_id"]
isOneToOne: false
      referencedRelation: "profile_cards"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "tutor_resources_tutor_id_fkey"
      columns: ["tutor_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"user_enrollments": {
                  Row: {
                    "course_id": string,"created_at": string,"id": string,"progress_map": NonNullable<Json>,"status": string | null,"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "course_id": string,"created_at"?: string,"id"?: string,"progress_map"?: NonNullable<Json>,"status"?: string | null,"updated_at"?: string,"user_id": string
                  }
                  Update: {
                    "course_id"?: string,"created_at"?: string,"id"?: string,"progress_map"?: NonNullable<Json>,"status"?: string | null,"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "user_enrollments_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profile_cards"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "user_enrollments_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"user_module_progress": {
                  Row: {
                    "assessments_completed": boolean,"created_at": string | null,"current_assessment_index": number,"current_lesson_index": number,"id": string,"lessons_completed": boolean,"module_id": string,"updated_at": string | null,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "assessments_completed"?: boolean,"created_at"?: string | null,"current_assessment_index"?: number,"current_lesson_index"?: number,"id"?: string,"lessons_completed"?: boolean,"module_id": string,"updated_at"?: string | null,"user_id": string
                  }
                  Update: {
                    "assessments_completed"?: boolean,"created_at"?: string | null,"current_assessment_index"?: number,"current_lesson_index"?: number,"id"?: string,"lessons_completed"?: boolean,"module_id"?: string,"updated_at"?: string | null,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "user_module_progress_module_id_fkey"
      columns: ["module_id"]
isOneToOne: false
      referencedRelation: "course_modules"
      referencedColumns: ["id"]
    }
                  ]
                }
          }
          Views: {
"teen_consents_current": {
 Row: {"teen_id": string | null,"parent_id": string | null,"consent_type": string | null,"granted": boolean | null,"policy_version": string | null,"created_at": string | null}
 Relationships: []
},
            "profile_cards": {
                  Row: {
                    "avatar_url": string | null,"bio": string | null,"created_at": string | null,"discipline": string | null,"expertise": string | null,"faculty_badge_id": string | null,"full_name": string | null,"highlights": (string)[] | null,"id": string,"institution_name": string | null,"is_approved_faculty": boolean | null,"location": string | null,"modules_taught": (string)[] | null,"qualifications": string | null,"role": string | null,"role_title": string | null,"school_institution": string | null,"track_slug": string | null,"years_experience": string | null
                  }
                  ComputedFields: never
                  Insert: {
                           "avatar_url"?: string | null,"bio"?: string | null,"created_at"?: string | null,"discipline"?: string | null,"expertise"?: string | null,"faculty_badge_id"?: string | null,"full_name"?: string | null,"highlights"?: (string)[] | null,"id"?: string | null,"institution_name"?: string | null,"is_approved_faculty"?: boolean | null,"location"?: string | null,"modules_taught"?: (string)[] | null,"qualifications"?: string | null,"role"?: string | null,"role_title"?: string | null,"school_institution"?: string | null,"track_slug"?: string | null,"years_experience"?: string | null
                         }
                        Update: {
                           "avatar_url"?: string | null,"bio"?: string | null,"created_at"?: string | null,"discipline"?: string | null,"expertise"?: string | null,"faculty_badge_id"?: string | null,"full_name"?: string | null,"highlights"?: (string)[] | null,"id"?: string | null,"institution_name"?: string | null,"is_approved_faculty"?: boolean | null,"location"?: string | null,"modules_taught"?: (string)[] | null,"qualifications"?: string | null,"role"?: string | null,"role_title"?: string | null,"school_institution"?: string | null,"track_slug"?: string | null,"years_experience"?: string | null
                         }
                        Relationships: [
                    
                  ]
                }
          }
          Functions: {
            "admin_certificate_candidates":
{ Args: Record<PropertyKey, never>; Returns: {
              "average_score": number,"certificate_type": string,"completed_on": string,"course_id": number,"course_title": string,"email": string,"full_name": string,"started_on": string,"tier": string,"user_id": string
            }[]
                           },
"tutor_teen_roster": { Args: Record<PropertyKey, never>; Returns: { teen_id: string; first_name: string; age_band: string; course_id: number; course_title: string; enrollment_id: number }[] }
"get_my_certificate_status":
{ Args: Record<PropertyKey, never>; Returns: {
              "basic_done": boolean,"certificate_type": string,"completed_on": string,"course_id": number,"course_title": string,"has_access": boolean,"is_complete": boolean,"items_done": number,"items_total": number,"ledger_average_score": number,"ledger_completion_date": string,"ledger_course_scope": string,"ledger_full_name": string,"ledger_id": string,"ledger_track_name": string,"standard_done": boolean,"started_on": string,"tier": string
            }[]
                           },
"lesson_outline": { Args: { p_course_id: number }; Returns: { module_id: string; lesson_number: number; slide_index: number; slide_title: string }[] }
"my_unread": { Args: Record<PropertyKey, never>; Returns: Json }
"unread_for": { Args: { p_user: string }; Returns: number }
"read_my_alerts": { Args: { p_link?: string }; Returns: undefined }
"save_push_subscription": { Args: { p_endpoint: string; p_p256dh: string; p_auth: string }; Returns: undefined }
"remove_push_subscription": { Args: { p_endpoint: string }; Returns: undefined }
"my_module_access": { Args: { p_module_id: string }; Returns: boolean }
"submit_quiz": { Args: { p_module_id: string; p_lesson_number: number; p_answers: Json }; Returns: Json }
"get_my_peer_group":
{ Args: Record<PropertyKey, never>; Returns: {
              "course_id": number,"student_id": string,"tutor_id": string
            }[]
                           }
          }
          Enums: {
            "membership_status_enum": "free"|"premium","user_role": "student"|"tutor"|"admin"|"pending_tutor","user_status_enum": "active"|"disabled"|"under_review"
          }
          CompositeTypes: {
            [_ in never]: never
          }
        }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
      Row: infer R
    }
    ? R
    : never
  : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Insert: infer I
    }
    ? I
    : never
  : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Update: infer U
    }
    ? U
    : never
  : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
  ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
  : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "graphql_public": {
          Enums: {
            
          }
        },"public": {
          Enums: {
            "membership_status_enum": ["free", "premium"],"user_role": ["student", "tutor", "admin", "pending_tutor"],"user_status_enum": ["active", "disabled", "under_review"]
          }
        }
} as const
