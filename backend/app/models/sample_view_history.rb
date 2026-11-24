class SampleViewHistory < ApplicationRecord
  belongs_to :user
  belongs_to :sample

  validates :sample_id, uniqueness: { scope: :user_id }
  validates :view_count, numericality: { only_integer: true, greater_than_or_equal_to: 0 }
  validates :last_viewed_at, presence: true
end
