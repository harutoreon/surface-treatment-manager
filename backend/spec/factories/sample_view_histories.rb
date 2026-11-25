FactoryBot.define do
  factory :sample_view_history do
    association :user
    association :sample
    view_count { 1 }
    last_viewed_at { Time.current }
  end
end
