from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [('leadsapp', '0002_dynamic_lead_features')]

    operations = [
        migrations.AddField(
            model_name='lead',
            name='source',
            field=models.CharField(
                choices=[
                    ('Website', 'Website'), ('Referral', 'Referral'),
                    ('Social Media', 'Social Media'), ('Cold Call', 'Cold Call'),
                    ('Email', 'Email'), ('Advertisement', 'Advertisement'),
                    ('Other', 'Other')
                ],
                default='Other',
                max_length=30,
            ),
        ),
    ]
