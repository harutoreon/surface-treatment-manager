require "rails_helper"

RSpec.describe SampleViewHistory, type: :model do
  describe "ファクトリ" do
    it "有効なファクトリを持つ" do
      expect(FactoryBot.build(:sample_view_history)).to be_valid
    end
  end

  describe "関連" do
    it "user に属する" do
      history = FactoryBot.create(:sample_view_history)
      expect(history.user).to be_a(User)
    end

    it "sample に属する" do
      history = FactoryBot.create(:sample_view_history)
      expect(history.sample).to be_a(Sample)
    end

    it "user がなければ無効" do
      history = FactoryBot.build(:sample_view_history, user: nil)
      expect(history).not_to be_valid
      expect(history.errors[:user]).to be_present
    end

    it "sample がなければ無効" do
      history = FactoryBot.build(:sample_view_history, sample: nil)
      expect(history).not_to be_valid
      expect(history.errors[:sample]).to be_present
    end
  end

  describe "バリデーション" do
    describe "sample_id の一意性(user_id スコープ)" do
      let(:user)   { FactoryBot.create(:user) }
      let(:sample) { FactoryBot.create(:sample) }

      before { FactoryBot.create(:sample_view_history, user: user, sample: sample) }

      it "同じユーザーが同じサンプルの履歴を重複して持てない" do
        duplicate = FactoryBot.build(:sample_view_history, user: user, sample: sample)
        expect(duplicate).not_to be_valid
        expect(duplicate.errors[:sample_id]).to be_present
      end

      it "別ユーザーなら同じサンプルの履歴を持てる" do
        other = FactoryBot.build(:sample_view_history, user: FactoryBot.create(:user), sample: sample)
        expect(other).to be_valid
      end

      it "同じユーザーでも別サンプルなら履歴を持てる" do
        category_id = sample.category_id
        other = FactoryBot.build(:sample_view_history, user: user, sample: FactoryBot.create(:sample, category_id: category_id))
        expect(other).to be_valid
      end
    end

    describe "view_count" do
      it "0 は有効(境界値)" do
        expect(FactoryBot.build(:sample_view_history, view_count: 0)).to be_valid
      end

      it "負数は無効" do
        history = FactoryBot.build(:sample_view_history, view_count: -1)
        expect(history).not_to be_valid
        expect(history.errors[:view_count]).to be_present
      end

      it "小数は無効" do
        expect(FactoryBot.build(:sample_view_history, view_count: 1.5)).not_to be_valid
      end

      it "nil は無効" do
        expect(FactoryBot.build(:sample_view_history, view_count: nil)).not_to be_valid
      end
    end

    describe "last_viewed_at" do
      it "nil は無効" do
        history = FactoryBot.build(:sample_view_history, last_viewed_at: nil)
        expect(history).not_to be_valid
        expect(history.errors[:last_viewed_at]).to be_present
      end
    end
  end

  describe "DB 制約" do
    it "ユニークインデックスにより、バリデーションを迂回しても重複は保存できない" do
      user   = FactoryBot.create(:user)
      sample = FactoryBot.create(:sample)
      FactoryBot.create(:sample_view_history, user: user, sample: sample)

      duplicate = FactoryBot.build(:sample_view_history, user: user, sample: sample)

      expect { duplicate.save!(validate: false) }
        .to raise_error(ActiveRecord::RecordNotUnique)
    end
  end
end